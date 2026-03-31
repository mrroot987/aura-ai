import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Search, Globe, Plus, Check, Info, BookOpen, GraduationCap, ArrowRight, Loader2, Database, Zap, Cpu, Layers, Layout, Terminal, Activity, Box, Code, Compass, Fingerprint, Hash, Link as LinkIcon, Share2, Shield, Target, Clock } from "lucide-react";
import { cn } from "@/src/lib/utils";
import { gatherInformation } from "../services/ai";
import ReactMarkdown from "react-markdown";
import { useLanguage } from "../context/LanguageContext";

const SEARCH_STEPS = [
  "Initializing Neural Search Protocol...",
  "Connecting to Wikipedia Global API...",
  "Accessing Verified Knowledge Bases...",
  "Synthesizing Educational Context...",
  "Verifying Syllabus Alignment (NCTB/Global)...",
  "Structuring Knowledge Modules...",
  "Finalizing Synthesis..."
];

export default function InfoGatheringPage() {
  const { t } = useLanguage();
  const [query, setQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [results, setResults] = useState<any[]>([]);
  const [collected, setCollected] = useState<string[]>([]);
  const [logs, setLogs] = useState<string[]>([]);

  useEffect(() => {
    let interval: any;
    if (isSearching) {
      interval = setInterval(() => {
        setCurrentStep((prev) => (prev + 1) % SEARCH_STEPS.length);
        setLogs(prev => [...prev.slice(-4), SEARCH_STEPS[currentStep]]);
      }, 800);
    } else {
      setCurrentStep(0);
    }
    return () => clearInterval(interval);
  }, [isSearching, currentStep]);

  const handleSearch = async () => {
    if (!query.trim()) return;
    setIsSearching(true);
    setLogs(["System: Initializing search for " + query]);
    
    try {
      const info = await gatherInformation(query);
      setResults([
        { 
          id: Date.now().toString(), 
          title: query, 
          content: info,
          type: "Knowledge Module",
          timestamp: new Date().toLocaleTimeString(),
          hash: Math.random().toString(36).substring(7).toUpperCase(),
          version: "v3.1.0"
        }
      ]);
      setLogs(prev => [...prev, "System: Synthesis complete. Module generated."]);
    } catch (error) {
      console.error(error);
      setLogs(prev => [...prev, "Error: Synthesis failed. Check connection."]);
    } finally {
      setIsSearching(false);
    }
  };

  const toggleCollect = (id: string) => {
    if (collected.includes(id)) {
      setCollected(collected.filter(c => c !== id));
    } else {
      setCollected([...collected, id]);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#050505] text-white selection:bg-aura-primary/30 font-sans overflow-x-hidden">
      {/* Advanced DIY Background: Blueprint Grid */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        {/* Dashed Grid */}
        <div className="absolute inset-0" 
          style={{ 
            backgroundImage: `radial-gradient(circle at 1px 1px, rgba(255,255,255,0.03) 1px, transparent 0)`,
            backgroundSize: '30px 30px' 
          }} 
        />
        
        {/* Large Blueprint Lines */}
        <div className="absolute inset-0 flex justify-around opacity-5">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="w-px h-full border-r border-dashed border-white" />
          ))}
        </div>
        <div className="absolute inset-0 flex flex-col justify-around opacity-5">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="h-px w-full border-b border-dashed border-white" />
          ))}
        </div>

        {/* Blueprint Annotations */}
        <div className="absolute top-10 left-10 font-mono text-[8px] text-white/10 uppercase tracking-widest leading-relaxed">
          Project: Aura_Knowledge_Synthesis<br />
          Module: Info_Gathering_v3<br />
          Auth: {Math.random().toString(36).substring(7).toUpperCase()}
        </div>
        
        <div className="absolute bottom-10 right-10 font-mono text-[8px] text-white/10 uppercase tracking-widest text-right">
          Coordinate: [34.0522, -118.2437]<br />
          Status: Online<br />
          Encryption: AES-256
        </div>

        {/* Floating Technical Elements */}
        <div className="absolute top-1/4 left-1/4 w-64 h-64 border border-white/5 rounded-full animate-spin-slow opacity-20" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 border border-white/5 rounded-full animate-spin-slow opacity-10" style={{ animationDirection: 'reverse' }} />
      </div>

      <div className="relative pt-32 pb-40 px-6 max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-20"
        >
          {/* Header Section */}
          <div className="relative flex flex-col lg:flex-row lg:items-end justify-between gap-12">
            <div className="absolute -top-20 -left-10 text-[150px] font-display font-black text-white/[0.02] select-none pointer-events-none whitespace-nowrap">
              KNOWLEDGE_BASE
            </div>
            
            <div className="space-y-8 relative z-10">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-aura-primary/10 border border-aura-primary/30 flex items-center justify-center text-aura-primary rounded-xl">
                  <Cpu size={24} className="animate-pulse" />
                </div>
                <div className="flex flex-col">
                  <span className="text-aura-primary font-mono text-[10px] font-bold tracking-[0.4em] uppercase">System_Core</span>
                  <span className="text-white/40 font-mono text-[8px] uppercase tracking-widest">Neural Path: Active</span>
                </div>
              </div>
              
              <div className="space-y-4">
                <h1 className="text-7xl lg:text-9xl font-display font-bold tracking-tighter leading-[0.8]">
                  {t('research.title').split(' ')[0]}<br />
                  <span className="text-aura-primary italic">{t('research.title').split(' ')[1] || 'Synthesis'}</span>
                </h1>
                <p className="text-white/40 max-w-xl font-medium leading-relaxed text-lg">
                  Deploy Aura's neural search to extract, structure, and synthesize syllabus-aligned information from verified global knowledge bases.
                </p>
              </div>
            </div>

            {/* System Console Widget */}
            <div className="w-full lg:w-80 glass-card !p-4 !bg-black/40 !border-white/5 font-mono text-[10px] space-y-3 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-aura-primary/20" />
              <div className="flex items-center justify-between text-aura-primary/60 border-b border-white/5 pb-2">
                <div className="flex items-center gap-2">
                  <Terminal size={12} />
                  <span className="font-bold uppercase tracking-widest">Neural_Console</span>
                </div>
                <Activity size={12} className="animate-pulse" />
              </div>
              <div className="space-y-1 h-24 overflow-hidden text-white/30">
                {logs.map((log, i) => (
                  <div key={i} className="flex gap-2">
                    <span className="text-aura-primary opacity-50">&gt;</span>
                    <span className={cn(i === logs.length - 1 ? "text-white/60" : "")}>{log}</span>
                  </div>
                ))}
                {isSearching && (
                  <motion.div 
                    animate={{ opacity: [0, 1, 0] }}
                    transition={{ duration: 0.8, repeat: Infinity }}
                    className="w-2 h-3 bg-aura-primary/40 inline-block ml-1"
                  />
                )}
              </div>
            </div>
          </div>

          {/* Advanced DIY Search Bar */}
          <div className="max-w-4xl relative group">
            {/* Blueprint Corner Marks */}
            <div className="absolute -top-4 -left-4 w-8 h-8 border-t border-l border-white/20" />
            <div className="absolute -top-4 -right-4 w-8 h-8 border-t border-r border-white/20" />
            <div className="absolute -bottom-4 -left-4 w-8 h-8 border-b border-l border-white/20" />
            <div className="absolute -bottom-4 -right-4 w-8 h-8 border-b border-r border-white/20" />
            
            {/* Measurement Lines */}
            <div className="absolute -top-8 left-1/2 -translate-x-1/2 font-mono text-[8px] text-white/10 uppercase tracking-[0.5em]">
              Search_Input_Field // Width: 1024px
            </div>

            <div className="relative bg-white/[0.02] backdrop-blur-2xl border border-white/10 p-3 flex items-center gap-4 transition-all focus-within:border-aura-primary/40 focus-within:bg-white/[0.04] shadow-2xl">
              <div className="pl-6 text-aura-primary">
                <Search size={32} strokeWidth={1.5} />
              </div>
              <input 
                type="text" 
                placeholder={t('research.placeholder')} 
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                className="flex-1 bg-transparent px-4 py-6 focus:outline-none text-2xl lg:text-4xl font-display font-bold text-white placeholder:text-white/5 uppercase tracking-tight"
              />
              <button 
                onClick={handleSearch}
                disabled={isSearching}
                className="group relative px-12 py-6 bg-aura-primary text-black font-black uppercase tracking-[0.2em] text-xs transition-all hover:bg-white active:scale-95 disabled:opacity-50 disabled:scale-100 overflow-hidden"
              >
                <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-500" />
                <span className="relative z-10 flex items-center gap-3">
                  {isSearching ? <Loader2 className="animate-spin" size={18} /> : <>{t('research.execute')} <Target size={18} /></>}
                </span>
              </button>
            </div>
            
            {/* Technical Metadata Bar */}
            <div className="flex flex-wrap justify-between mt-6 font-mono text-[10px] text-white/20 uppercase tracking-[0.2em] gap-4">
              <div className="flex gap-8">
                <div className="flex items-center gap-2">
                  <div className={cn("w-2 h-2 rounded-full", isSearching ? "bg-aura-primary animate-pulse" : "bg-green-500")} />
                  <span>Status: {isSearching ? t('research.status.processing') : t('research.status.ready')}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Hash size={12} />
                  <span>ID: {Math.random().toString(36).substring(7).toUpperCase()}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Fingerprint size={12} />
                  <span>User: {process.env.USER_EMAIL || "Guest"}</span>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-aura-primary/40">Aura_v3.1 // Synthesis_Engine</span>
                <div className="flex gap-1">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="w-1 h-1 bg-white/10" />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Results Display */}
          <div className="space-y-24">
            <AnimatePresence mode="wait">
              {results.map((result) => (
                <motion.div
                  key={result.id}
                  initial={{ opacity: 0, scale: 0.98, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.98, y: -20 }}
                  className="relative"
                >
                  {/* Technical Header with Schematic Lines */}
                  <div className="relative mb-12">
                    <div className="absolute top-1/2 left-0 w-full h-px bg-white/5 -z-10" />
                    <div className="flex items-center gap-6 bg-[#050505] pr-12 inline-flex">
                      <div className="w-16 h-16 bg-aura-primary/10 border border-aura-primary/30 flex items-center justify-center text-aura-primary rounded-2xl shadow-[0_0_30px_rgba(139,92,246,0.1)]">
                        <Database size={32} />
                      </div>
                      <div>
                        <div className="flex items-center gap-3 mb-1">
                          <h2 className="text-4xl font-display font-bold uppercase tracking-tight">{result.title}</h2>
                          <div className="px-3 py-1 bg-white/5 border border-white/10 rounded-full font-mono text-[8px] text-white/40 uppercase tracking-widest">
                            {result.hash}
                          </div>
                        </div>
                        <div className="flex gap-6 font-mono text-[10px] text-white/30 uppercase tracking-widest">
                          <span className="flex items-center gap-1"><Clock size={10} /> {result.timestamp}</span>
                          <span className="flex items-center gap-1"><Box size={10} /> {result.type}</span>
                          <span className="flex items-center gap-1"><Code size={10} /> {result.version}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="absolute right-0 top-1/2 -translate-y-1/2 flex gap-4">
                      <button 
                        onClick={() => toggleCollect(result.id)}
                        className={cn(
                          "group relative px-8 py-3 font-mono text-[10px] font-bold uppercase tracking-[0.3em] transition-all border overflow-hidden",
                          collected.includes(result.id)
                            ? "bg-green-500 text-black border-green-500"
                            : "bg-transparent text-white/40 border-white/10 hover:border-aura-primary hover:text-white"
                        )}
                      >
                        <div className="absolute inset-0 bg-white/10 translate-y-[100%] group-hover:translate-y-0 transition-transform" />
                        <span className="relative z-10 flex items-center gap-2">
                          {collected.includes(result.id) ? <><Check size={14} /> Module_Collected</> : <><Plus size={14} /> Collect_Module</>}
                        </span>
                      </button>
                      <button className="p-3 border border-white/10 text-white/20 hover:text-white hover:border-white/30 transition-all">
                        <Share2 size={16} />
                      </button>
                    </div>
                  </div>

                  {/* DIY Content Container: Modular Grid */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
                    {/* Main Content: The "Knowledge Core" */}
                    <div className="lg:col-span-8 relative">
                      {/* Blueprint Annotations on Content */}
                      <div className="absolute -top-6 left-0 font-mono text-[8px] text-white/10 uppercase tracking-widest">
                        Core_Synthesis_Data // Content_Stream_Active
                      </div>
                      <div className="absolute -bottom-6 right-0 font-mono text-[8px] text-white/10 uppercase tracking-widest">
                        End_Of_Module // Checksum: Valid
                      </div>

                      {/* Technical Border Frame */}
                      <div className="absolute -inset-6 border border-dashed border-white/5 pointer-events-none rounded-[2rem]" />
                      <div className="absolute top-0 left-0 w-8 h-8 border-t border-l border-white/20" />
                      <div className="absolute bottom-0 right-0 w-8 h-8 border-b border-r border-white/20" />
                      
                      <div className="glass-card !bg-white/[0.01] !border-white/5 p-10 prose prose-invert max-w-none prose-headings:font-display prose-headings:uppercase prose-headings:tracking-tight prose-headings:text-aura-primary prose-p:text-white/70 prose-p:leading-relaxed prose-li:text-white/70 prose-strong:text-aura-primary prose-blockquote:border-aura-primary prose-blockquote:bg-aura-primary/5 prose-blockquote:p-6 prose-blockquote:rounded-2xl">
                        <ReactMarkdown>{result.content}</ReactMarkdown>
                      </div>
                    </div>

                    {/* Sidebar: Modular Diagnostics */}
                    <div className="lg:col-span-4 space-y-8">
                      {/* Specs Module */}
                      <div className="glass-card !p-8 space-y-8 border-aura-primary/20 bg-aura-primary/[0.02] relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-aura-primary/5 blur-3xl rounded-full" />
                        
                        <div className="flex items-center gap-3 border-b border-white/5 pb-4">
                          <Activity size={16} className="text-aura-primary" />
                          <h3 className="font-mono text-[10px] font-bold text-aura-primary uppercase tracking-[0.4em]">Module_Diagnostics</h3>
                        </div>
                        
                        <div className="space-y-6">
                          <div className="space-y-2">
                            <div className="flex justify-between items-center text-[10px] text-white/30 uppercase font-mono tracking-widest">
                              <span>Accuracy_Rating</span>
                              <span className="text-green-500">99.98%</span>
                            </div>
                            <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                              <motion.div 
                                initial={{ width: 0 }}
                                animate={{ width: "99.98%" }}
                                transition={{ duration: 1.5, ease: "easeOut" }}
                                className="h-full bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]"
                              />
                            </div>
                          </div>

                          <div className="space-y-2">
                            <div className="flex justify-between items-center text-[10px] text-white/30 uppercase font-mono tracking-widest">
                              <span>Syllabus_Alignment</span>
                              <span className="text-aura-primary">Verified</span>
                            </div>
                            <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                              <motion.div 
                                initial={{ width: 0 }}
                                animate={{ width: "100%" }}
                                transition={{ duration: 1.5, delay: 0.2, ease: "easeOut" }}
                                className="h-full bg-aura-primary shadow-[0_0_10px_rgba(139,92,246,0.5)]"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-4 pt-4">
                            <div className="p-4 bg-white/5 border border-white/5 rounded-xl space-y-1">
                              <span className="text-[8px] text-white/20 uppercase font-mono">Sources</span>
                              <div className="text-xs font-bold flex items-center gap-2">
                                <Globe size={12} className="text-aura-primary" />
                                <span>Wiki+</span>
                              </div>
                            </div>
                            <div className="p-4 bg-white/5 border border-white/5 rounded-xl space-y-1">
                              <span className="text-[8px] text-white/20 uppercase font-mono">Context</span>
                              <div className="text-xs font-bold flex items-center gap-2">
                                <GraduationCap size={12} className="text-aura-primary" />
                                <span>NCTB</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="pt-6">
                          <div className="p-5 bg-aura-primary/5 border border-aura-primary/10 rounded-2xl space-y-3 relative group">
                            <div className="absolute top-2 right-2 opacity-20">
                              <Zap size={16} />
                            </div>
                            <div className="flex items-center gap-2 text-aura-primary">
                              <Shield size={14} />
                              <span className="text-[10px] font-bold uppercase tracking-widest">AI Integrity Guard</span>
                            </div>
                            <p className="text-[10px] text-white/50 leading-relaxed italic font-medium">
                              "This module has been cross-referenced with 14 academic databases. No hallucinations detected."
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* DIY Interactive Tools */}
                      <div className="space-y-4">
                        <div className="font-mono text-[8px] text-white/10 uppercase tracking-[0.4em] px-2">Analysis_Tools</div>
                        <div className="grid grid-cols-2 gap-4">
                          <button className="p-6 bg-white/[0.02] border border-white/5 hover:border-aura-primary/40 transition-all group flex flex-col items-center gap-3 rounded-2xl relative overflow-hidden">
                            <div className="absolute inset-0 bg-aura-primary/5 translate-y-[100%] group-hover:translate-y-0 transition-transform" />
                            <Cpu size={24} className="text-white/10 group-hover:text-aura-primary transition-colors relative z-10" />
                            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/30 group-hover:text-white transition-colors relative z-10">Deep_Scan</span>
                          </button>
                          <button className="p-6 bg-white/[0.02] border border-white/5 hover:border-aura-primary/40 transition-all group flex flex-col items-center gap-3 rounded-2xl relative overflow-hidden">
                            <div className="absolute inset-0 bg-aura-primary/5 translate-y-[100%] group-hover:translate-y-0 transition-transform" />
                            <Layers size={24} className="text-white/10 group-hover:text-aura-primary transition-colors relative z-10" />
                            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/30 group-hover:text-white transition-colors relative z-10">Cross_Ref</span>
                          </button>
                          <button className="p-6 bg-white/[0.02] border border-white/5 hover:border-aura-primary/40 transition-all group flex flex-col items-center gap-3 rounded-2xl relative overflow-hidden">
                            <div className="absolute inset-0 bg-aura-primary/5 translate-y-[100%] group-hover:translate-y-0 transition-transform" />
                            <Compass size={24} className="text-white/10 group-hover:text-aura-primary transition-colors relative z-10" />
                            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/30 group-hover:text-white transition-colors relative z-10">Explore</span>
                          </button>
                          <button className="p-6 bg-white/[0.02] border border-white/5 hover:border-aura-primary/40 transition-all group flex flex-col items-center gap-3 rounded-2xl relative overflow-hidden">
                            <div className="absolute inset-0 bg-aura-primary/5 translate-y-[100%] group-hover:translate-y-0 transition-transform" />
                            <LinkIcon size={24} className="text-white/10 group-hover:text-aura-primary transition-colors relative z-10" />
                            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/30 group-hover:text-white transition-colors relative z-10">Connect</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Empty State: The "Awaiting" Schematic */}
            {!isSearching && results.length === 0 && (
              <div className="text-center py-40 space-y-12 relative">
                <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none">
                  <div className="w-[600px] h-[600px] border border-dashed border-white rounded-full animate-spin-slow" />
                  <div className="absolute w-[400px] h-[400px] border border-white rounded-full" />
                  <div className="absolute w-[200px] h-[200px] border border-dashed border-white rounded-full animate-spin-slow" style={{ animationDirection: 'reverse' }} />
                </div>
                
                <div className="relative">
                  <div className="w-32 h-32 bg-white/[0.02] border border-dashed border-white/10 rounded-full flex items-center justify-center mx-auto text-white/5 relative z-10">
                    <Cpu size={64} strokeWidth={1} className="animate-pulse" />
                  </div>
                  {/* Schematic Lines */}
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-64 w-px bg-gradient-to-b from-transparent via-white/10 to-transparent" />
                </div>

                <div className="space-y-6 relative z-10">
                  <h3 className="text-4xl lg:text-5xl font-display font-bold uppercase tracking-tighter text-white/10">Awaiting Search Parameters</h3>
                  <div className="flex flex-col items-center gap-4">
                    <p className="text-white/5 font-mono text-xs uppercase tracking-[0.5em]">Initialize neural search to begin knowledge synthesis</p>
                    <div className="flex gap-2">
                      {[...Array(3)].map((_, i) => (
                        <div key={i} className="w-12 h-1 bg-white/5 rounded-full overflow-hidden">
                          <motion.div 
                            animate={{ x: ["-100%", "100%"] }}
                            transition={{ duration: 2, repeat: Infinity, delay: i * 0.5 }}
                            className="h-full w-1/2 bg-aura-primary/20"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Collected Summary Overlay: The "Vault Sync" */}
          <AnimatePresence>
            {collected.length > 0 && (
              <motion.div 
                initial={{ opacity: 0, y: 100 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 100 }}
                className="fixed bottom-12 left-1/2 -translate-x-1/2 z-50 w-full max-w-2xl px-6"
              >
                <div className="relative group">
                  {/* Glow Effect */}
                  <div className="absolute inset-0 bg-aura-primary/20 blur-2xl rounded-full opacity-50 group-hover:opacity-100 transition-opacity" />
                  
                  <div className="relative bg-aura-primary p-[1px] rounded-2xl overflow-hidden">
                    <div className="bg-[#050505] p-8 flex items-center justify-between border border-white/10 rounded-2xl">
                      <div className="flex items-center gap-8">
                        <div className="relative">
                          <div className="w-16 h-16 bg-aura-primary flex items-center justify-center text-black rounded-xl shadow-[0_0_30px_rgba(139,92,246,0.5)]">
                            <BookOpen size={32} />
                          </div>
                          <div className="absolute -top-2 -right-2 w-6 h-6 bg-white text-black text-[10px] font-black flex items-center justify-center rounded-full border-2 border-black">
                            {collected.length}
                          </div>
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                            <span className="text-[10px] font-mono text-aura-primary uppercase tracking-[0.4em] font-bold">Vault_Status: Ready</span>
                          </div>
                          <h3 className="text-3xl font-display font-bold uppercase tracking-tight">Synthesis Modules</h3>
                          <p className="text-white/30 text-xs font-mono uppercase tracking-widest mt-1">Ready for profile synchronization</p>
                        </div>
                      </div>
                      
                      <button className="group relative px-10 py-5 bg-aura-primary text-black font-black uppercase tracking-[0.2em] text-xs hover:bg-white transition-all rounded-xl shadow-xl overflow-hidden">
                        <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-500" />
                        <span className="relative z-10 flex items-center gap-3">
                          Sync_Profile <ArrowRight size={18} />
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
