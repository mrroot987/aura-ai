import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Send, Image as ImageIcon, X, Loader2, User, Bot, Trash2, Volume2, Sparkles, Camera, Check, History, Plus, ChevronLeft, ChevronRight, MessageSquare, LogIn, Brain, Copy, RotateCcw, Square, Settings, Menu, ArrowDown, Mic, MicOff, Home, ArrowUpRight, Zap, ShieldCheck, GraduationCap, Clock } from "lucide-react";
import { cn } from "@/src/lib/utils";
import Character from "../components/Character";
import { chatWithAuraStream, generateSpeech } from "../services/ai";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import Webcam from "react-webcam";
import { useFirebase } from "../context/FirebaseContext";
import { db } from "../firebase";
import { useNavigate } from "react-router-dom";
import { 
  collection, 
  doc, 
  addDoc, 
  setDoc, 
  getDocs, 
  onSnapshot, 
  query, 
  orderBy, 
  serverTimestamp, 
  deleteDoc, 
  limit,
  Timestamp,
  getDoc
} from "firebase/firestore";
import { handleFirestoreError, OperationType } from "../lib/firestoreUtils";

interface Message {
  id?: string;
  role: "user" | "aura";
  content: string;
  image?: string;
  timestamp?: any;
}

interface ChatRoom {
  id: string;
  title: string;
  timestamp: number;
}

const SUGGESTED_PROMPTS = [
  { title: "Math Solver", text: "SSC Math Chapter 2 solve", icon: Brain },
  { title: "Physics Notes", text: "HSC Physics 1st paper notes", icon: Zap },
  { title: "Grammar Help", text: "English grammar rules for Tense", icon: GraduationCap },
  { title: "Science Explain", text: "Explain photosynthesis in Bengali", icon: Sparkles }
];

export default function ChatPage() {
  const { user, login, isAuthReady } = useFirebase();
  const navigate = useNavigate();
  const [rooms, setRooms] = useState<ChatRoom[]>([]);
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isAnalyzingImage, setIsAnalyzingImage] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [expression, setExpression] = useState<"idle" | "talking" | "thinking" | "happy">("idle");
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'bn-BD'; // Default to Bengali

      recognitionRef.current.onresult = (event: any) => {
        let interimTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            setInput(prev => prev + event.results[i][0].transcript);
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error("Speech recognition error", event.error);
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }
  }, []);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      setIsListening(true);
      recognitionRef.current?.start();
    }
  };
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const webcamRef = useRef<Webcam>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Handle Scroll Visibility
  useEffect(() => {
    const handleScroll = () => {
      if (scrollRef.current) {
        const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
        setShowScrollButton(scrollHeight - scrollTop - clientHeight > 200);
      }
    };
    const current = scrollRef.current;
    current?.addEventListener("scroll", handleScroll);
    return () => current?.removeEventListener("scroll", handleScroll);
  }, []);

  // Fetch Rooms
  useEffect(() => {
    if (!user) {
      setRooms([]);
      setActiveRoomId(null);
      return;
    }

    const roomsRef = collection(db, "users", user.uid, "chatRooms");
    const q = query(roomsRef, orderBy("timestamp", "desc"));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedRooms = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as ChatRoom[];
      
      setRooms(fetchedRooms);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, `users/${user.uid}/chatRooms`);
    });

    return () => unsubscribe();
  }, [user]);

  // Fetch Messages for Active Room
  useEffect(() => {
    if (!user || !activeRoomId) {
      setMessages([]);
      return;
    }

    const messagesRef = collection(db, "users", user.uid, "chatRooms", activeRoomId, "messages");
    const q = query(messagesRef, orderBy("timestamp", "asc"));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedMessages = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Message[];
      
      setMessages(fetchedMessages);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, `users/${user.uid}/chatRooms/${activeRoomId}/messages`);
    });

    return () => unsubscribe();
  }, [user, activeRoomId]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async (textOverride?: string, isRegenerate = false) => {
    const textToSend = textOverride || input;
    const imageToProcess = selectedImage;
    if ((!textToSend.trim() && !imageToProcess) || isLoading || !user) return;

    let currentRoomId = activeRoomId;

    // Abort previous request if any
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    try {
      // If no active room, create one first
      if (!currentRoomId && user) {
        const roomsRef = collection(db, "users", user.uid, "chatRooms");
        const newRoomId = doc(roomsRef).id;
        const newRoomRef = doc(db, "users", user.uid, "chatRooms", newRoomId);
        
        await setDoc(newRoomRef, {
          id: newRoomId,
          title: textToSend.slice(0, 30) + (textToSend.length > 30 ? "..." : ""),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          timestamp: Date.now()
        });
        
        currentRoomId = newRoomId;
        setActiveRoomId(newRoomId);
      }

      if (!isRegenerate && currentRoomId) {
        const userMessage: any = { 
          role: "user", 
          content: textToSend, 
          timestamp: serverTimestamp()
        };
        
        if (imageToProcess) {
          userMessage.image = imageToProcess;
        }
        
        setInput("");
        setSelectedImage(null);
        
        // 1. Save User Message
        const messagesRef = collection(db, "users", user.uid, "chatRooms", currentRoomId, "messages");
        await addDoc(messagesRef, userMessage);

        // 2. Update Room Title and Timestamp
        const roomRef = doc(db, "users", user.uid, "chatRooms", currentRoomId);
        const updateData: any = { 
          timestamp: Date.now(),
          updatedAt: serverTimestamp()
        };
        
        if (messages.length === 0) {
          updateData.title = textToSend.slice(0, 30) + (textToSend.length > 30 ? "..." : "");
        }
        
        await setDoc(roomRef, updateData, { merge: true });
      }

      setIsLoading(true);
      if (imageToProcess) setIsAnalyzingImage(true);
      setExpression("thinking");

      if (textareaRef.current) textareaRef.current.style.height = "58px";

      if (currentRoomId) {
        const messagesRef = collection(db, "users", user.uid, "chatRooms", currentRoomId, "messages");
        
        // 3. Prepare History for AI
        const history = messages.slice(-10).map(m => ({
          role: m.role === "user" ? "user" : "model",
          parts: [{ text: m.content }]
        }));

        // 4. Get AI Response
        setExpression("talking");
        let fullContent = "";
        
        const stream = chatWithAuraStream(textToSend, history, selectedImage || undefined, abortControllerRef.current.signal);
        
        // Create a placeholder for Aura's message in Firestore
        const auraMsgRef = await addDoc(messagesRef, {
          role: "aura",
          content: "",
          timestamp: serverTimestamp()
        });

        for await (const chunk of stream) {
          fullContent += chunk;
          // Update Firestore in real-time
          await setDoc(auraMsgRef, { content: fullContent }, { merge: true });
        }
        
        setExpression("happy");
        setTimeout(() => setExpression("idle"), 2000);
      }
    } catch (error: any) {
      if (error.name === "AbortError") {
        console.log("Request aborted");
      } else {
        console.error(error);
        if (user && activeRoomId) {
          const messagesRef = collection(db, "users", user.uid, "chatRooms", activeRoomId, "messages");
          await addDoc(messagesRef, {
            role: "aura",
            content: "দুঃখিত, আমি কোনো সমস্যার সম্মুখীন হয়েছি। আপনার এপিআই কি (API Key) সঠিক আছে কিনা যাচাই করুন।",
            timestamp: serverTimestamp()
          });
        }
      }
      setExpression("idle");
    } finally {
      setIsLoading(false);
      setIsAnalyzingImage(false);
      abortControllerRef.current = null;
    }
  };

  const stopGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setIsLoading(false);
      setExpression("idle");
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const regenerateResponse = async () => {
    if (messages.length < 1 || !user || !activeRoomId) return;
    
    const lastMsg = messages[messages.length - 1];
    if (lastMsg.role === "aura" && lastMsg.id) {
      try {
        await deleteDoc(doc(db, "users", user.uid, "chatRooms", activeRoomId, "messages", lastMsg.id));
      } catch (e) {
        console.error("Failed to delete last message", e);
      }
    }
    
    const lastUserMessage = [...messages].reverse().find(m => m.role === "user");
    if (lastUserMessage) {
      handleSend(lastUserMessage.content, true);
    }
  };

  const scrollToBottom = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  };

  const startStudyPlanner = () => {
    handleSend("I want to learn something new. Please ask me some diagnostic questions to understand my level and then create a study routine for me.");
  };

  const clearChat = async () => {
    if (!user || !activeRoomId) return;
    if (!confirm("Are you sure you want to clear all messages in this room?")) return;
    
    try {
      const messagesRef = collection(db, "users", user.uid, "chatRooms", activeRoomId, "messages");
      const snapshot = await getDocs(messagesRef);
      const deletePromises = snapshot.docs.map(doc => deleteDoc(doc.ref));
      await Promise.all(deletePromises);
      
      // Add initial greeting back
      await addDoc(messagesRef, {
        role: "aura",
        content: "Chat cleared. How can I help you now?",
        timestamp: serverTimestamp()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `users/${user.uid}/chatRooms/${activeRoomId}/messages`);
    }
  };

  const goHome = () => {
    setActiveRoomId(null);
    setInput("");
    setSelectedImage(null);
    setIsLoading(false);
    setIsAnalyzingImage(false);
    setExpression("idle");
    if (window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    navigate("/");
  };

  const createNewRoom = async () => {
    if (!user) return;
    try {
      const roomsRef = collection(db, "users", user.uid, "chatRooms");
      const newRoomId = doc(roomsRef).id;
      const newRoomRef = doc(db, "users", user.uid, "chatRooms", newRoomId);
      
      await setDoc(newRoomRef, {
        id: newRoomId,
        title: "New Chat",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        timestamp: Date.now()
      });
      
      // Add initial greeting
      const messagesRef = collection(db, "users", user.uid, "chatRooms", newRoomId, "messages");
      await addDoc(messagesRef, {
        role: "aura",
        content: "আসসালামু আলাইকুম! আমি Aura. আজ তুমি কী শিখতে চাও? কোনো ম্যাথ প্রবলেম থাকলে ছবি তুলে পাঠাতে পারো!",
        timestamp: serverTimestamp()
      });

      setActiveRoomId(newRoomId);
      setExpression("happy");
      setTimeout(() => setExpression("idle"), 2000);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}/chatRooms`);
    }
  };

  const deleteRoom = async (id: string) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, "users", user.uid, "chatRooms", id));
      if (activeRoomId === id) {
        const remainingRooms = rooms.filter(r => r.id !== id);
        setActiveRoomId(remainingRooms.length > 0 ? remainingRooms[0].id : null);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `users/${user.uid}/chatRooms/${id}`);
    }
  };

  const capturePhoto = useCallback(() => {
    const imageSrc = webcamRef.current?.getScreenshot();
    if (imageSrc) {
      setSelectedImage(imageSrc);
      setShowCamera(false);
    }
  }, [webcamRef]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSpeak = (text: string) => {
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      setExpression("idle");
      return;
    }

    setIsSpeaking(true);
    setExpression("talking");
    
    const utterance = new SpeechSynthesisUtterance(text);
    // Detect language
    if (/[অ-য়]/.test(text)) {
      utterance.lang = 'bn-BD';
    } else {
      utterance.lang = 'en-US';
    }

    utterance.onend = () => {
      setIsSpeaking(false);
      setExpression("idle");
    };

    utterance.onerror = () => {
      setIsSpeaking(false);
      setExpression("idle");
    };

    window.speechSynthesis.speak(utterance);
  };

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    if (textareaRef.current) {
      textareaRef.current.style.height = "58px";
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  };

  if (!isAuthReady) {
    return (
      <div className="h-screen flex items-center justify-center">
        <Loader2 className="animate-spin text-aura-primary" size={48} />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="h-screen flex flex-col items-center justify-center p-8 text-center bg-aura-dark">
        <div className="w-24 h-24 bg-aura-primary/20 rounded-full flex items-center justify-center mb-8 animate-pulse">
          <Bot size={48} className="text-aura-primary" />
        </div>
        <h1 className="text-4xl font-display font-bold mb-4 aura-gradient">Welcome to Aura AI</h1>
        <p className="text-white/60 mb-8 max-w-md">
          Please login to save your study sessions and access your personalized AI tutor.
        </p>
        <button
          onClick={login}
          className="flex items-center gap-3 px-8 py-4 bg-aura-primary rounded-full hover:scale-105 transition-all font-bold text-lg glow"
        >
          <LogIn size={20} />
          Login with Google
        </button>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-[#0a0502] text-white overflow-hidden font-sans">
      {/* Sidebar - Chat History */}
      <AnimatePresence mode="wait">
        {isSidebarOpen && (
          <motion.div
            initial={{ x: -300, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -300, opacity: 0 }}
            className="w-80 border-r border-white/10 flex flex-col bg-[#0f0a07] z-30"
          >
            <div className="p-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-aura-primary flex items-center justify-center">
                  <Brain className="text-white" size={18} />
                </div>
                <h1 className="font-bold text-lg tracking-tight">Aura</h1>
              </div>
              <button 
                onClick={() => setIsSidebarOpen(false)}
                className="p-2 hover:bg-white/5 rounded-lg transition-colors text-white/40"
              >
                <ChevronLeft size={18} />
              </button>
            </div>

            <div className="px-4 mb-6 space-y-2">
              <button
                onClick={goHome}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-sm font-semibold border",
                  !activeRoomId 
                    ? "bg-aura-primary text-white shadow-lg shadow-aura-primary/20 border-transparent" 
                    : "bg-white/5 border-white/10 text-white/60 hover:bg-white/10"
                )}
              >
                <Sparkles size={16} />
                Home
              </button>
              <button
                onClick={createNewRoom}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-all text-sm font-semibold text-white/60"
              >
                <Plus size={16} />
                New Session
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 space-y-1 custom-scrollbar">
              {rooms.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-4">
                  <div className="p-4 rounded-2xl bg-white/5 border border-white/5 text-white/20">
                    <History size={32} />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-white/40">No history yet</p>
                    <p className="text-[10px] text-white/20 uppercase tracking-widest leading-relaxed">Your chat sessions will appear here</p>
                  </div>
                </div>
              ) : (
                rooms.map((room) => (
                  <button
                    key={room.id}
                    onClick={() => {
                      setActiveRoomId(room.id);
                      if (window.innerWidth < 768) setIsSidebarOpen(false);
                    }}
                    className={cn(
                      "w-full flex flex-col p-3 rounded-xl transition-all group border border-transparent",
                      activeRoomId === room.id 
                        ? "bg-white/10 text-white border-white/10 shadow-lg" 
                        : "text-white/40 hover:text-white/60 hover:bg-white/5"
                    )}
                  >
                    <div className="w-full flex items-center justify-between mb-1">
                      <div className="flex items-center gap-3 overflow-hidden">
                        <MessageSquare size={14} className={activeRoomId === room.id ? "text-aura-primary" : "text-white/20"} />
                        <span className="truncate text-xs font-bold">{room.title}</span>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteRoom(room.id);
                        }}
                        className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-400 transition-all"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                    {room.timestamp && (
                      <div className="flex items-center gap-2 pl-6">
                        <Clock size={10} className="text-white/20" />
                        <span className="text-[9px] text-white/20 font-medium">
                          {new Date(room.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' })} at {new Date(room.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    )}
                  </button>
                ))
              )}
            </div>

            <div className="p-4 border-t border-white/10 bg-black/20 space-y-4">
              <button
                onClick={() => setShowSettings(true)}
                className="w-full flex items-center gap-3 p-3 rounded-2xl hover:bg-white/5 transition-all text-white/60 hover:text-white border border-transparent hover:border-white/10"
              >
                <Settings size={20} />
                <span className="text-sm font-medium">Settings</span>
              </button>

              {user ? (
                <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/5 border border-white/5">
                  <img 
                    src={user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.uid}`} 
                    alt="User" 
                    className="w-10 h-10 rounded-xl border border-white/10"
                    referrerPolicy="no-referrer"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold truncate">{user.displayName || "User"}</p>
                    <p className="text-[10px] text-white/40 truncate">{user.email}</p>
                  </div>
                </div>
              ) : (
                <button
                  onClick={login}
                  className="w-full flex items-center justify-center gap-2 p-4 rounded-2xl bg-white/5 hover:bg-white/10 transition-all border border-white/10 font-bold"
                >
                  <LogIn size={20} />
                  Sign In to Save History
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toggle Sidebar Button (when closed) */}
      {!isSidebarOpen && (
        <button
          onClick={() => setIsSidebarOpen(true)}
          className="fixed left-4 top-4 z-40 p-3 glass rounded-2xl hover:bg-white/10 transition-all text-white/60 hover:text-white shadow-2xl"
        >
          <ChevronRight size={24} />
        </button>
      )}

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col relative bg-gradient-to-b from-[#0a0502] to-[#150a05]">
        {/* Header */}
        <div className="h-16 border-b border-white/5 flex items-center justify-between px-6 sticky top-0 z-20 bg-[#0a0502]/80 backdrop-blur-md">
          <div className="flex items-center gap-4">
            {!isSidebarOpen && (
              <button
                onClick={() => setIsSidebarOpen(true)}
                className="p-2 hover:bg-white/5 rounded-lg text-white/40"
              >
                <Menu size={20} />
              </button>
            )}
            <div className="flex items-center gap-3 cursor-pointer group" onClick={goHome}>
              <div className="w-8 h-8 rounded-lg bg-aura-primary flex items-center justify-center group-hover:scale-110 transition-transform">
                <Brain className="text-white" size={18} />
              </div>
              <div className="flex flex-col">
                <h2 className="font-bold text-sm tracking-tight">Aura</h2>
                <span className="text-[8px] text-aura-primary font-bold uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">Go Home</span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <button
              onClick={goHome}
              className="p-2 hover:bg-white/5 rounded-lg text-white/40 hover:text-white transition-all flex items-center gap-2"
              title="Home"
            >
              <Home size={18} />
              <span className="hidden sm:inline text-xs font-bold uppercase tracking-widest">Home</span>
            </button>
            <div className="w-px h-4 bg-white/10 mx-1" />
            <button
              onClick={clearChat}
              className="p-2 hover:bg-white/5 rounded-lg text-white/10 hover:text-red-400 transition-all"
              title="Clear Chat"
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>

        {/* Messages */}
        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-4 sm:p-8 space-y-8 custom-scrollbar scroll-smooth"
        >
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center max-w-4xl mx-auto text-center space-y-12 py-12">
              <div className="relative">
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="w-24 h-24 rounded-[2rem] bg-aura-primary flex items-center justify-center shadow-[0_0_50px_rgba(139,92,246,0.3)] relative z-10"
                >
                  <Brain size={48} className="text-white" />
                </motion.div>
                <motion.div 
                  className="absolute inset-0 bg-aura-primary/20 blur-3xl rounded-full"
                  animate={{ scale: [1, 1.5, 1], opacity: [0.3, 0.6, 0.3] }}
                  transition={{ duration: 4, repeat: Infinity }}
                />
              </div>

              <div className="space-y-4">
                <motion.h1 
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="text-4xl sm:text-6xl font-bold tracking-tight text-white aura-gradient"
                >
                  Elite AI Learning Companion
                </motion.h1>
                <motion.p 
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="text-white/60 text-lg sm:text-xl max-w-2xl mx-auto font-medium"
                >
                  আসসালামু আলাইকুম! আমি Aura. তোমার পড়াশোনার যেকোনো সমস্যায় আমি আছি তোমার সাথে।
                </motion.p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-3xl px-4">
                {SUGGESTED_PROMPTS.map((prompt, i) => (
                  <motion.button
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 + i * 0.1 }}
                    onClick={() => handleSend(prompt.text)}
                    className="group flex flex-col items-start p-6 rounded-3xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-aura-primary/30 transition-all text-left relative overflow-hidden"
                  >
                    <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                      <ArrowUpRight size={20} className="text-aura-primary" />
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-aura-primary/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                      <prompt.icon size={20} className="text-aura-primary" />
                    </div>
                    <h3 className="text-white font-bold mb-1">{prompt.title}</h3>
                    <p className="text-white/40 text-xs leading-relaxed">{prompt.text}</p>
                  </motion.button>
                ))}
              </div>

              <div className="flex items-center gap-6 pt-8 text-white/20">
                <div className="flex flex-col items-center gap-2">
                  <div className="p-3 rounded-2xl border border-white/5">
                    <Zap size={20} />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-widest">Fast Response</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <div className="p-3 rounded-2xl border border-white/5">
                    <ShieldCheck size={20} />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-widest">Accurate Data</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <div className="p-3 rounded-2xl border border-white/5">
                    <GraduationCap size={20} />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-widest">Expert Tutor</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="max-w-4xl mx-auto w-full space-y-8 pb-12">
              <AnimatePresence mode="popLayout">
                {messages.map((msg, i) => (
                  <motion.div
                    layout
                    initial={{ 
                      y: 20, 
                      opacity: 0, 
                      scale: 0.9,
                      x: msg.role === "user" ? 20 : -20 
                    }}
                    animate={{ 
                      y: 0, 
                      opacity: 1, 
                      scale: 1,
                      x: 0
                    }}
                    transition={{ 
                      type: "spring", 
                      stiffness: 300, 
                      damping: 25,
                      opacity: { duration: 0.2 }
                    }}
                    key={i}
                    className={cn(
                      "flex gap-3 sm:gap-6 group",
                      msg.role === "user" ? "flex-row-reverse" : "flex-row"
                    )}
                  >
                  <div className={cn(
                    "w-10 h-10 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-lg",
                    msg.role === "user" ? "bg-white/10" : "bg-aura-primary"
                  )}>
                    {msg.role === "user" ? (
                      <User size={20} className="text-white/60" />
                    ) : (
                      <Brain size={20} className="text-white" />
                    )}
                  </div>
                  
                  <div className={cn(
                    "flex flex-col max-w-[85%] sm:max-w-[80%] space-y-3",
                    msg.role === "user" ? "items-end" : "items-start"
                  )}>
                    <div className={cn(
                      "p-4 sm:p-5 rounded-2xl text-sm sm:text-base leading-relaxed shadow-sm relative group/msg",
                      msg.role === "user" 
                        ? "bg-white/5 text-white border border-white/10" 
                        : "bg-aura-primary/10 text-white/90 border border-aura-primary/20"
                    )}>
                      {msg.role === "aura" && (msg.content.includes("$$") || msg.content.includes("$")) && (
                        <div className="absolute -top-3 left-4 bg-aura-primary px-2 py-0.5 rounded-full flex items-center gap-1 shadow-lg border border-white/20">
                          <Brain size={10} className="text-white" />
                          <span className="text-[8px] font-bold uppercase tracking-tighter text-white">Math Solver</span>
                        </div>
                      )}
                          {msg.image && (
                            <div className="relative group/img-container mb-4">
                              <img 
                                src={msg.image} 
                                alt="Uploaded" 
                                className="max-w-full rounded-2xl border border-white/10 shadow-2xl"
                                referrerPolicy="no-referrer"
                              />
                              {isLoading && isAnalyzingImage && i === messages.length - 1 && msg.role === "user" && (
                                <div className="absolute inset-0 bg-aura-primary/20 backdrop-blur-[1px] rounded-2xl overflow-hidden pointer-events-none flex flex-col items-center justify-center">
                                  <motion.div 
                                    className="h-1 w-full bg-aura-primary shadow-[0_0_20px_rgba(139,92,246,1)] z-10"
                                    animate={{ top: ["0%", "100%", "0%"] }}
                                    transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
                                    style={{ position: "absolute" }}
                                  />
                                  <div className="bg-black/60 backdrop-blur-md px-4 py-2 rounded-full border border-white/10 flex items-center gap-2 animate-pulse">
                                    <Loader2 className="animate-spin text-aura-primary" size={14} />
                                    <span className="text-[10px] font-bold uppercase tracking-widest text-white">Analyzing...</span>
                                  </div>
                                </div>
                              )}
                            </div>
                          )}
                      <div className="prose prose-invert max-w-none prose-p:leading-relaxed prose-pre:bg-black/50 prose-pre:border prose-pre:border-white/10 prose-pre:rounded-2xl text-sm sm:text-base">
                        <ReactMarkdown 
                          remarkPlugins={[remarkMath]} 
                          rehypePlugins={[rehypeKatex]}
                        >
                          {msg.content}
                        </ReactMarkdown>
                      </div>

                      {/* Message Actions */}
                      <div className={cn(
                        "absolute top-2 opacity-0 group-hover/msg:opacity-100 transition-opacity flex gap-1",
                        msg.role === "user" ? "right-full mr-2" : "left-full ml-2"
                      )}>
                        <button
                          onClick={() => copyToClipboard(msg.content, msg.id!)}
                          className="p-2 hover:bg-white/10 rounded-lg text-white/40 hover:text-white transition-colors flex items-center gap-1"
                          title="Copy"
                        >
                          {copiedId === msg.id ? (
                            <>
                              <Check size={14} className="text-green-400" />
                              <span className="text-[10px] font-bold text-green-400">Copied!</span>
                            </>
                          ) : (
                            <Copy size={14} />
                          )}
                        </button>
                        {msg.role === "aura" && i === messages.length - 1 && (
                          <button
                            onClick={regenerateResponse}
                            className="p-2 hover:bg-white/10 rounded-lg text-white/40 hover:text-white transition-colors"
                            title="Regenerate"
                          >
                            <RotateCcw size={14} />
                          </button>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3 px-2">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-white/20">
                        {msg.timestamp?.toDate ? msg.timestamp.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Just now'}
                      </span>
                      {msg.role === "aura" && (
                        <button
                          onClick={() => handleSpeak(msg.content)}
                          className={cn(
                            "p-2 rounded-lg hover:bg-white/5 transition-all",
                            isSpeaking ? "text-aura-primary" : "text-white/20 hover:text-white/60"
                          )}
                        >
                          <Volume2 size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
              {isLoading && (
                <motion.div
                  layout
                  initial={{ opacity: 0, y: 10, scale: 0.9, x: -20 }}
                  animate={{ opacity: 1, y: 0, scale: 1, x: 0 }}
                  transition={{ 
                    type: "spring", 
                    stiffness: 300, 
                    damping: 25,
                    opacity: { duration: 0.2 }
                  }}
                  className="flex gap-3 sm:gap-6"
                >
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-aura-primary flex items-center justify-center shrink-0 shadow-lg relative overflow-hidden">
                    <motion.div 
                      className="absolute inset-0 bg-white/20"
                      animate={{ 
                        scale: [1, 1.5, 1],
                        opacity: [0.2, 0.5, 0.2]
                      }}
                      transition={{ duration: 2, repeat: Infinity }}
                    />
                    <Brain size={20} className="text-white relative z-10" />
                  </div>
                  <div className="p-4 sm:p-6 glass rounded-[1.5rem] sm:rounded-[2rem] rounded-tl-none border border-white/5 flex flex-col gap-4 min-w-[240px] relative overflow-hidden">
                    {/* Unique Skeletal Thinking Animation */}
                    <motion.div 
                      className="absolute inset-0 bg-gradient-to-r from-transparent via-aura-primary/5 to-transparent skew-x-12"
                      animate={{ x: ["-200%", "200%"] }}
                      transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                    />
                    
                    <div className="flex items-center justify-between relative z-10">
                      <div className="flex items-center gap-3">
                        <div className="flex gap-1">
                          {[0, 1, 2].map((i) => (
                            <motion.div
                              key={i}
                              className="w-1.5 h-1.5 bg-aura-primary rounded-full"
                              animate={{ 
                                scale: [1, 1.5, 1],
                                opacity: [0.3, 1, 0.3]
                              }}
                              transition={{ 
                                duration: 1, 
                                repeat: Infinity, 
                                delay: i * 0.2 
                              }}
                            />
                          ))}
                        </div>
                        <span className="text-white/40 font-bold uppercase tracking-widest text-[10px]">
                          {isAnalyzingImage ? "Analyzing Image..." : "Aura is Thinking..."}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <div className="w-1 h-1 bg-aura-primary rounded-full animate-ping" />
                        <span className="text-[8px] font-bold text-aura-primary uppercase tracking-tighter">Live</span>
                      </div>
                    </div>
                    
                    <div className="space-y-2 relative z-10">
                      <div className="relative h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                        <motion.div 
                          className="absolute inset-0 bg-gradient-to-r from-aura-primary/20 via-aura-primary to-aura-primary/20"
                          animate={{ x: ["-100%", "100%"] }}
                          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                        />
                      </div>
                      <div className="flex gap-2">
                        <div className="h-1.5 w-2/3 bg-white/5 rounded-full overflow-hidden relative">
                           <motion.div 
                            className="absolute inset-0 bg-white/10"
                            animate={{ opacity: [0.3, 0.6, 0.3] }}
                            transition={{ duration: 1.5, repeat: Infinity }}
                          />
                        </div>
                        <div className="h-1.5 w-1/3 bg-white/5 rounded-full overflow-hidden relative">
                           <motion.div 
                            className="absolute inset-0 bg-white/10"
                            animate={{ opacity: [0.3, 0.6, 0.3] }}
                            transition={{ duration: 1.5, repeat: Infinity, delay: 0.5 }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[8px] font-bold text-white/20 uppercase tracking-widest relative z-10">
                      <span>Processing Neural Path</span>
                      <span>{Math.floor(Math.random() * 100)}%</span>
                    </div>
                  </div>
                </motion.div>
              )}
              </AnimatePresence>
            </div>
          )}
        </div>

        {/* Scroll to Bottom Button */}
        {showScrollButton && (
          <button
            onClick={scrollToBottom}
            className="fixed bottom-32 right-8 z-30 p-3 bg-aura-primary text-white rounded-full shadow-2xl hover:scale-110 transition-all animate-bounce"
          >
            <ArrowDown size={20} />
          </button>
        )}

        {/* Input Area */}
        <div className="p-4 sm:p-6 bg-[#0a0502] border-t border-white/5">
          <div className="max-w-3xl mx-auto relative">
            {/* Image Preview */}
            <AnimatePresence>
              {selectedImage && (
                <motion.div
                  initial={{ y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: 10, opacity: 0 }}
                  className="absolute bottom-full mb-4 left-0 p-2 bg-white/5 border border-white/10 rounded-2xl shadow-2xl z-30"
                >
                  <div className="relative group">
                    <img 
                      src={selectedImage} 
                      alt="Preview" 
                      className="w-24 h-24 object-cover rounded-xl border border-white/10"
                      referrerPolicy="no-referrer"
                    />
                    <button
                      onClick={() => setSelectedImage(null)}
                      className="absolute -top-2 -right-2 p-1.5 bg-red-500 text-white rounded-full shadow-lg hover:scale-110 transition-transform"
                    >
                      <X size={12} />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            
            <div className="flex gap-3 items-end bg-white/5 border border-white/10 rounded-2xl p-2 focus-within:border-aura-primary/50 transition-all">
              <div className="flex gap-1">
                <button
                  onClick={toggleListening}
                  className={cn(
                    "p-3 transition-all rounded-xl",
                    isListening 
                      ? "bg-red-500/20 text-red-500 animate-pulse" 
                      : "text-white/20 hover:text-white/60"
                  )}
                  title={isListening ? "Stop Listening" : "Voice Typing"}
                >
                  {isListening ? <MicOff size={18} /> : <Mic size={18} />}
                </button>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="p-3 text-white/20 hover:text-white/60 transition-colors"
                  title="Upload Image"
                >
                  <ImageIcon size={18} />
                </button>
                <button
                  onClick={() => setShowCamera(true)}
                  className="p-3 text-white/20 hover:text-white/60 transition-colors"
                  title="Take Photo"
                >
                  <Camera size={18} />
                </button>
              </div>
              
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImageUpload}
                accept="image/*"
                className="hidden"
              />
              
              <div className="flex-1 relative">
                <textarea
                  ref={textareaRef}
                  value={input}
                  onChange={handleTextareaChange}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                  placeholder={activeRoomId ? "Ask Aura..." : "Select a session..."}
                  disabled={!activeRoomId}
                  className="w-full bg-transparent border-none px-2 py-3 focus:outline-none transition-all resize-none min-h-[44px] max-h-[200px] disabled:opacity-50 text-sm custom-scrollbar"
                />
              </div>
              
              {isLoading ? (
                <button
                  onClick={stopGeneration}
                  className="p-3 text-red-500 hover:bg-red-500/10 rounded-xl transition-all"
                  title="Stop"
                >
                  <Square size={18} className="fill-current" />
                </button>
              ) : (
                <button
                  onClick={() => handleSend()}
                  disabled={!activeRoomId || (!input.trim() && !selectedImage)}
                  className="p-3 bg-aura-primary text-white rounded-xl hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:hover:scale-100 shadow-lg shadow-aura-primary/20"
                >
                  <Send size={18} />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Settings Modal */}
      <AnimatePresence>
        {showSettings && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="w-full max-w-md glass rounded-[2.5rem] p-8 border border-white/10 shadow-2xl space-y-6"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-2xl font-bold">Settings</h3>
                <button onClick={() => setShowSettings(false)} className="p-2 hover:bg-white/5 rounded-full">
                  <X size={24} />
                </button>
              </div>

              <div className="space-y-4">
                <p className="text-white/60 text-sm">
                  Aura AI is now powered by Google Gemini. Please ensure your Gemini API key is set in the AI Studio settings.
                </p>
                <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
                  <p className="text-[10px] text-white/30 italic">
                    Get your key from <a href="https://aistudio.google.com/app/apikey" target="_blank" className="text-aura-primary hover:underline">AI Studio</a>
                  </p>
                </div>
              </div>

              <button
                onClick={() => setShowSettings(false)}
                className="w-full py-4 bg-aura-primary rounded-2xl font-bold hover:scale-[1.02] transition-all shadow-xl shadow-aura-primary/20"
              >
                Close
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Camera Modal */}
      <AnimatePresence>
        {showCamera && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-8 bg-black/90 backdrop-blur-xl"
          >
            <div className="relative w-full max-w-4xl glass rounded-[3rem] overflow-hidden border border-white/10 shadow-2xl">
              <Webcam
                audio={false}
                ref={webcamRef}
                screenshotFormat="image/jpeg"
                className="w-full aspect-video object-cover"
              />
              <div className="absolute bottom-12 left-0 right-0 flex justify-center gap-6">
                <button
                  onClick={() => setShowCamera(false)}
                  className="px-8 py-4 glass rounded-[1.5rem] hover:bg-white/10 transition-all font-bold"
                >
                  Cancel
                </button>
                <button
                  onClick={capturePhoto}
                  className="px-12 py-4 bg-aura-primary rounded-[1.5rem] hover:scale-105 active:scale-95 transition-all font-bold shadow-2xl shadow-aura-primary/30"
                >
                  Capture Photo
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}


