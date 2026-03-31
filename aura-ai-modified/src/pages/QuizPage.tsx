import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Trophy, Star, ChevronRight, RotateCcw, CheckCircle2, XCircle, Brain,
  GraduationCap, BookOpen, ArrowRight, Loader2, Gamepad2, Award, Target,
  Sparkles, Timer, Lock, Flame, Crown, Zap, Map, ChevronLeft
} from "lucide-react";
import { cn } from "@/src/lib/utils";
import { generateQuiz } from "../services/ai";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext";

interface Question {
  id: string;
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  difficulty: number;
}

interface QuizData {
  quizTitle: string;
  questions: Question[];
}

const CLASSES = ["Class 5", "Class 6", "Class 7", "Class 8", "Class 9", "Class 10", "HSC"];
const SUBJECTS = ["Math", "Science", "Physics", "Chemistry", "Biology", "English", "General Knowledge"];

const LEVEL_CONFIG = [
  { level: 1,  name: "Novice",      icon: "🌱", color: "#22c55e",  minScore: 0,   xpNeeded: 100  },
  { level: 2,  name: "Learner",     icon: "📚", color: "#16a34a",  minScore: 100, xpNeeded: 200  },
  { level: 3,  name: "Student",     icon: "✏️", color: "#3b82f6",  minScore: 200, xpNeeded: 350  },
  { level: 4,  name: "Thinker",     icon: "🧠", color: "#2563eb",  minScore: 350, xpNeeded: 550  },
  { level: 5,  name: "Solver",      icon: "🔬", color: "#8b5cf6",  minScore: 550, xpNeeded: 800  },
  { level: 6,  name: "Scholar",     icon: "🎓", color: "#7c3aed",  minScore: 800, xpNeeded: 1100 },
  { level: 7,  name: "Expert",      icon: "⚡", color: "#f59e0b",  minScore: 1100,xpNeeded: 1500 },
  { level: 8,  name: "Prodigy",     icon: "🌟", color: "#d97706",  minScore: 1500,xpNeeded: 2000 },
  { level: 9,  name: "Master",      icon: "🏆", color: "#ef4444",  minScore: 2000,xpNeeded: 2700 },
  { level: 10, name: "Champion",    icon: "👑", color: "#dc2626",  minScore: 2700,xpNeeded: 3500 },
  { level: 11, name: "Grandmaster", icon: "💎", color: "#06b6d4",  minScore: 3500,xpNeeded: 4500 },
  { level: 12, name: "Legend",      icon: "🔥", color: "#0891b2",  minScore: 4500,xpNeeded: 6000 },
  { level: 13, name: "Mythic",      icon: "🌌", color: "#a855f7",  minScore: 6000,xpNeeded: 8000 },
  { level: 14, name: "Immortal",    icon: "⚜️", color: "#9333ea",  minScore: 8000,xpNeeded: 11000},
  { level: 15, name: "Eternal",     icon: "🌠", color: "#ec4899",  minScore: 11000,xpNeeded: 99999},
];

// Click sound using Web Audio API
function playClickSound() {
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.1);
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.15);
  } catch(e) {}
}

function playSuccessSound() {
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    [523, 659, 784, 1047].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.2, ctx.currentTime + i * 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.1 + 0.2);
      osc.start(ctx.currentTime + i * 0.1);
      osc.stop(ctx.currentTime + i * 0.1 + 0.2);
    });
  } catch(e) {}
}

function playWrongSound() {
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(200, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.3);
    gain.gain.setValueAtTime(0.2, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.3);
  } catch(e) {}
}

function getLevelFromXP(xp: number) {
  for (let i = LEVEL_CONFIG.length - 1; i >= 0; i--) {
    if (xp >= LEVEL_CONFIG[i].minScore) return LEVEL_CONFIG[i];
  }
  return LEVEL_CONFIG[0];
}

// Map Node Component
function MapNode({ cfg, isCurrent, isUnlocked, isCompleted, onClick }: {
  cfg: typeof LEVEL_CONFIG[0];
  isCurrent: boolean;
  isUnlocked: boolean;
  isCompleted: boolean;
  onClick: () => void;
}) {
  return (
    <motion.button
      onClick={() => { if (isUnlocked) { playClickSound(); onClick(); } }}
      whileHover={isUnlocked ? { scale: 1.12 } : {}}
      whileTap={isUnlocked ? { scale: 0.95 } : {}}
      className={cn(
        "relative flex flex-col items-center gap-2 group",
        !isUnlocked && "cursor-not-allowed opacity-50"
      )}
    >
      {/* Pulse ring for current */}
      {isCurrent && (
        <motion.div
          animate={{ scale: [1, 1.4, 1], opacity: [0.6, 0, 0.6] }}
          transition={{ duration: 1.8, repeat: Infinity }}
          className="absolute inset-0 rounded-full border-2"
          style={{ borderColor: cfg.color }}
        />
      )}

      {/* Node circle */}
      <div
        className={cn(
          "w-16 h-16 rounded-full flex items-center justify-center text-2xl border-2 transition-all shadow-lg",
          isCompleted && "shadow-[0_0_20px_rgba(139,92,246,0.4)]",
          isCurrent && "shadow-[0_0_30px_rgba(139,92,246,0.6)]"
        )}
        style={{
          background: isUnlocked ? `${cfg.color}22` : 'rgba(255,255,255,0.03)',
          borderColor: isUnlocked ? cfg.color : 'rgba(255,255,255,0.1)',
        }}
      >
        {!isUnlocked ? <Lock size={20} className="text-white/20" /> : cfg.icon}
      </div>

      {/* Level label */}
      <div className="text-center">
        <div className="text-[10px] font-bold uppercase tracking-widest" style={{ color: isUnlocked ? cfg.color : 'rgba(255,255,255,0.2)' }}>
          Lv.{cfg.level}
        </div>
        <div className="text-[9px] text-white/30">{cfg.name}</div>
      </div>

      {/* Completed badge */}
      {isCompleted && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute -top-1 -right-1 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center"
        >
          <CheckCircle2 size={12} className="text-white" />
        </motion.div>
      )}
    </motion.button>
  );
}

export default function QuizPage() {
  const navigate = useNavigate();
  const { t, language } = useLanguage();
  
  const [step, setStep] = useState<"map" | "selection" | "quiz" | "result">("map");
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");
  const [level, setLevel] = useState(1);
  const [loading, setLoading] = useState(false);
  const [quizData, setQuizData] = useState<QuizData | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [showExplanation, setShowExplanation] = useState(false);
  const [badges, setBadges] = useState<string[]>([]);
  const [totalXP, setTotalXP] = useState<number>(() => parseInt(localStorage.getItem('aura-quiz-xp') || '0'));
  const [completedLevels, setCompletedLevels] = useState<number[]>(() => {
    try { return JSON.parse(localStorage.getItem('aura-completed-levels') || '[]'); } catch { return []; }
  });
  const [selectedMapLevel, setSelectedMapLevel] = useState<number>(1);
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [prevLevel, setPrevLevel] = useState(getLevelFromXP(parseInt(localStorage.getItem('aura-quiz-xp') || '0')));
  const [timeLeft, setTimeLeft] = useState(30);
  const timerRef = useRef<any>(null);

  const currentLevelCfg = getLevelFromXP(totalXP);

  // Unlock up to 1 beyond highest completed
  const highestCompleted = completedLevels.length > 0 ? Math.max(...completedLevels) : 0;
  const unlockedUpTo = Math.min(highestCompleted + 1, 15);

  useEffect(() => {
    if (step === "quiz" && !isAnswered) {
      setTimeLeft(30);
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            handleAnswer("__timeout__");
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [step, currentQuestionIndex, isAnswered]);

  const handleStartQuiz = async () => {
    if (!selectedClass || !selectedSubject) return;
    setLoading(true);
    const difficultyLevel = Math.ceil(selectedMapLevel / 5);
    const data = await generateQuiz(selectedClass, selectedSubject, difficultyLevel);
    setLoading(false);
    if (data) {
      setQuizData(data);
      setCurrentQuestionIndex(0);
      setScore(0);
      setSelectedOption(null);
      setIsAnswered(false);
      setStep("quiz");
    }
  };

  const handleAnswer = (option: string) => {
    if (isAnswered) return;
    clearInterval(timerRef.current);
    setSelectedOption(option);
    setIsAnswered(true);
    const correct = quizData?.questions[currentQuestionIndex]?.correctAnswer;
    if (option === correct) {
      setScore(s => s + 1);
      playSuccessSound();
    } else {
      playWrongSound();
    }
  };

  const handleOptionClick = (option: string) => {
    playClickSound();
    handleAnswer(option);
  };

  const handleNext = () => {
    playClickSound();
    setShowExplanation(false);
    if (currentQuestionIndex < (quizData?.questions.length || 0) - 1) {
      setCurrentQuestionIndex(i => i + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      finishQuiz();
    }
  };

  const finishQuiz = () => {
    const total = quizData?.questions.length || 1;
    const pct = score / total;
    const earned: string[] = [];
    if (pct === 1) earned.push("Perfect Score! 🎯");
    if (pct >= 0.8) earned.push("High Achiever! ⭐");
    if (pct >= 0.6) earned.push("Good Job! 👍");
    setBadges(earned);

    const xpGained = Math.round(pct * selectedMapLevel * 50);
    const newXP = totalXP + xpGained;
    const oldLvl = getLevelFromXP(totalXP);
    const newLvl = getLevelFromXP(newXP);

    setTotalXP(newXP);
    localStorage.setItem('aura-quiz-xp', String(newXP));

    // Mark level completed if passed (>= 60%)
    if (pct >= 0.6 && !completedLevels.includes(selectedMapLevel)) {
      const updated = [...completedLevels, selectedMapLevel];
      setCompletedLevels(updated);
      localStorage.setItem('aura-completed-levels', JSON.stringify(updated));
    }

    // Save stats for dashboard
    const stats = JSON.parse(localStorage.getItem('aura-quiz-stats') || '[]');
    stats.push({
      date: new Date().toISOString(),
      subject: selectedSubject,
      class: selectedClass,
      score: score,
      total,
      level: selectedMapLevel,
      xpGained,
    });
    localStorage.setItem('aura-quiz-stats', JSON.stringify(stats.slice(-50)));

    if (newLvl.level > oldLvl.level) {
      setPrevLevel(oldLvl);
      setShowLevelUp(true);
      setTimeout(() => setShowLevelUp(false), 3500);
    }

    setStep("result");
  };

  // ---- MAP VIEW ----
  if (step === "map") {
    const xpForCurrent = currentLevelCfg.xpNeeded;
    const xpForPrev = currentLevelCfg.minScore;
    const xpProgress = Math.min(((totalXP - xpForPrev) / (xpForCurrent - xpForPrev)) * 100, 100);

    return (
      <div className="relative min-h-screen pt-32 pb-20 px-6 max-w-5xl mx-auto">
        {/* Level Up Overlay */}
        <AnimatePresence>
          {showLevelUp && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md"
            >
              <motion.div
                initial={{ scale: 0.5, y: 50 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.5, y: -50 }}
                className="text-center space-y-6"
              >
                <motion.div
                  animate={{ rotate: [0, -10, 10, -10, 10, 0] }}
                  transition={{ duration: 0.6 }}
                  className="text-8xl"
                >
                  {currentLevelCfg.icon}
                </motion.div>
                <div>
                  <p className="text-aura-primary font-mono text-sm uppercase tracking-widest mb-2">{t('quiz.levelUp')}</p>
                  <h2 className="text-5xl font-display font-bold">{currentLevelCfg.name}</h2>
                  <p className="text-white/40 text-lg mt-2">Level {currentLevelCfg.level} Unlocked!</p>
                </div>
                <motion.div
                  animate={{ opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                  className="flex justify-center gap-1"
                >
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={24} className="text-yellow-400 fill-yellow-400" />
                  ))}
                </motion.div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-10">
          {/* Header */}
          <div className="text-center space-y-3">
            <div className="inline-flex items-center gap-2 px-4 py-2 glass rounded-full mb-4">
              <Map size={16} className="text-aura-primary" />
              <span className="text-xs font-bold uppercase tracking-widest text-aura-primary">Learning Map</span>
            </div>
            <h1 className="text-5xl lg:text-7xl font-display font-bold">
              {language === 'bn' ? 'কুইজ অ্যারেনা' : 'Quiz Arena'}
            </h1>
            <p className="text-white/40">{language === 'bn' ? 'লেভেল বেছে নিন এবং খেলুন' : 'Select a level and play'}</p>
          </div>

          {/* XP & Current Level */}
          <div className="glass-card p-6 flex flex-col sm:flex-row items-center gap-6">
            <div className="text-5xl">{currentLevelCfg.icon}</div>
            <div className="flex-1 w-full space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-white/40 uppercase tracking-widest font-mono">Current Rank</p>
                  <h3 className="text-2xl font-bold" style={{ color: currentLevelCfg.color }}>
                    Level {currentLevelCfg.level} — {currentLevelCfg.name}
                  </h3>
                </div>
                <div className="text-right">
                  <p className="text-xs text-white/40 uppercase tracking-widest font-mono">Total XP</p>
                  <p className="text-2xl font-bold text-aura-primary">{totalXP.toLocaleString()}</p>
                </div>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-white/30">
                  <span>{totalXP} XP</span>
                  <span>{currentLevelCfg.xpNeeded} XP</span>
                </div>
                <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${xpProgress}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className="h-full rounded-full"
                    style={{ background: currentLevelCfg.color }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Map Grid with connecting paths */}
          <div className="relative">
            <p className="text-xs text-white/30 uppercase tracking-widest font-mono text-center mb-8">
              {language === 'bn' ? 'লেভেলে ক্লিক করুন শুরু করতে' : 'Click a level node to start'}
            </p>

            {/* Snake/Map Layout */}
            <div className="space-y-8">
              {[0, 1, 2].map(row => {
                const rowLevels = LEVEL_CONFIG.slice(row * 5, row * 5 + 5);
                const isReverse = row % 2 === 1;
                const displayLevels = isReverse ? [...rowLevels].reverse() : rowLevels;
                return (
                  <div key={row} className="relative">
                    <div className="flex items-center justify-center gap-4 sm:gap-8 relative">
                      {/* Path line */}
                      <div className="absolute top-8 left-[10%] right-[10%] h-0.5 bg-white/5" />
                      
                      {displayLevels.map((cfg) => {
                        const isUnlocked = cfg.level <= unlockedUpTo + 1 || cfg.level === 1;
                        const isCompleted = completedLevels.includes(cfg.level);
                        const isCurrent = currentLevelCfg.level === cfg.level;
                        return (
                          <MapNode
                            key={cfg.level}
                            cfg={cfg}
                            isCurrent={isCurrent}
                            isUnlocked={cfg.level === 1 || isUnlocked}
                            isCompleted={isCompleted}
                            onClick={() => {
                              setSelectedMapLevel(cfg.level);
                              setStep("selection");
                            }}
                          />
                        );
                      })}
                    </div>

                    {/* Connector to next row */}
                    {row < 2 && (
                      <div className={cn(
                        "w-0.5 h-8 bg-white/5 mx-auto mt-2",
                        isReverse ? "ml-[10%]" : "mr-[10%]"
                      )} />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  // ---- SELECTION VIEW ----
  if (step === "selection") {
    const lvlCfg = LEVEL_CONFIG[selectedMapLevel - 1];
    return (
      <div className="relative min-h-screen pt-32 pb-20 px-6 max-w-2xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
          <button
            onClick={() => { playClickSound(); setStep("map"); }}
            className="flex items-center gap-2 text-white/40 hover:text-white transition-colors"
          >
            <ChevronLeft size={18} />
            <span className="text-sm">{language === 'bn' ? 'ম্যাপে ফিরুন' : 'Back to Map'}</span>
          </button>

          <div className="text-center space-y-3">
            <div className="text-6xl">{lvlCfg.icon}</div>
            <h2 className="text-4xl font-display font-bold" style={{ color: lvlCfg.color }}>
              Level {lvlCfg.level} — {lvlCfg.name}
            </h2>
            <p className="text-white/40 text-sm">
              {language === 'bn' ? 'ক্লাস ও বিষয় বেছে নিন' : 'Select class and subject to begin'}
            </p>
          </div>

          <div className="glass-card space-y-6">
            {/* Class Selection */}
            <div className="space-y-3">
              <p className="text-xs font-bold uppercase tracking-widest text-white/40">{t('quiz.selectClass')}</p>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {CLASSES.map(cls => (
                  <button
                    key={cls}
                    onClick={() => { playClickSound(); setSelectedClass(cls); }}
                    className={cn(
                      "py-2.5 rounded-xl text-xs font-bold transition-all border",
                      selectedClass === cls
                        ? "bg-aura-primary text-white border-aura-primary"
                        : "bg-white/5 text-white/50 border-white/10 hover:border-white/30"
                    )}
                  >
                    {cls}
                  </button>
                ))}
              </div>
            </div>

            {/* Subject Selection */}
            <div className="space-y-3">
              <p className="text-xs font-bold uppercase tracking-widest text-white/40">{t('quiz.selectSubject')}</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {SUBJECTS.map(sub => (
                  <button
                    key={sub}
                    onClick={() => { playClickSound(); setSelectedSubject(sub); }}
                    className={cn(
                      "py-2.5 rounded-xl text-xs font-bold transition-all border",
                      selectedSubject === sub
                        ? "bg-aura-primary text-white border-aura-primary"
                        : "bg-white/5 text-white/50 border-white/10 hover:border-white/30"
                    )}
                  >
                    {sub}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleStartQuiz}
              disabled={!selectedClass || !selectedSubject || loading}
              className="w-full py-4 bg-aura-primary text-white font-bold rounded-xl flex items-center justify-center gap-2 disabled:opacity-50 hover:bg-aura-primary/80 transition-all"
            >
              {loading ? <><Loader2 size={18} className="animate-spin" /> {t('quiz.generating')}</> : <>{t('quiz.start')} <ArrowRight size={18} /></>}
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  // ---- QUIZ VIEW ----
  if (step === "quiz" && quizData) {
    const question = quizData.questions[currentQuestionIndex];
    const isCorrect = selectedOption === question.correctAnswer;
    const isLast = currentQuestionIndex === quizData.questions.length - 1;

    return (
      <div className="relative min-h-screen pt-32 pb-20 px-6 max-w-2xl mx-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentQuestionIndex}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            className="space-y-6"
          >
            {/* Progress */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs text-white/40">
                <span>{t('quiz.question')} {currentQuestionIndex + 1} {t('quiz.of')} {quizData.questions.length}</span>
                <span className="flex items-center gap-1 text-aura-primary">
                  <Timer size={14} />
                  {timeLeft}s
                </span>
              </div>
              <div className="h-1.5 w-full bg-white/5 rounded-full">
                <motion.div
                  className="h-full bg-aura-primary rounded-full"
                  animate={{ width: `${((currentQuestionIndex) / quizData.questions.length) * 100}%` }}
                />
              </div>
            </div>

            {/* Question */}
            <div className="glass-card space-y-6">
              <p className="text-lg font-semibold leading-relaxed">{question.question}</p>

              <div className="space-y-3">
                {question.options.map((option) => {
                  const isSelected = selectedOption === option;
                  const isRight = option === question.correctAnswer;
                  return (
                    <motion.button
                      key={option}
                      whileTap={!isAnswered ? { scale: 0.98 } : {}}
                      onClick={() => handleOptionClick(option)}
                      disabled={isAnswered}
                      className={cn(
                        "w-full p-4 rounded-xl text-left font-medium transition-all border text-sm",
                        !isAnswered && "hover:border-aura-primary/50 hover:bg-aura-primary/5",
                        isAnswered && isRight && "bg-green-500/20 border-green-500 text-green-400",
                        isAnswered && isSelected && !isRight && "bg-red-500/20 border-red-500 text-red-400",
                        !isAnswered || (!isSelected && !isRight) ? "bg-white/5 border-white/10" : ""
                      )}
                    >
                      <div className="flex items-center gap-3">
                        {isAnswered && isRight && <CheckCircle2 size={18} className="text-green-400 shrink-0" />}
                        {isAnswered && isSelected && !isRight && <XCircle size={18} className="text-red-400 shrink-0" />}
                        {(!isAnswered || (!isSelected && !isRight)) && (
                          <div className="w-5 h-5 rounded-full border border-white/20 shrink-0" />
                        )}
                        {option}
                      </div>
                    </motion.button>
                  );
                })}
              </div>

              {/* Explanation */}
              <AnimatePresence>
                {isAnswered && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="space-y-3"
                  >
                    <div className={cn(
                      "text-center py-2 rounded-lg font-bold",
                      isCorrect ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"
                    )}>
                      {isCorrect ? t('quiz.correct') : t('quiz.wrong')}
                    </div>
                    <div className="p-4 bg-aura-primary/5 border border-aura-primary/20 rounded-xl text-sm text-white/70">
                      <p className="text-xs font-bold uppercase tracking-widest text-aura-primary mb-2">{t('quiz.explanation')}</p>
                      {question.explanation}
                    </div>
                    <button
                      onClick={handleNext}
                      className="w-full py-3 bg-aura-primary text-white rounded-xl font-bold flex items-center justify-center gap-2"
                    >
                      {isLast ? t('quiz.finish') : t('quiz.next')} <ChevronRight size={18} />
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    );
  }

  // ---- RESULT VIEW ----
  if (step === "result") {
    const total = quizData?.questions.length || 1;
    const pct = score / total;
    const xpGained = Math.round(pct * selectedMapLevel * 50);
    return (
      <div className="relative min-h-screen pt-32 pb-20 px-6 max-w-xl mx-auto">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="space-y-8 text-center">
          <motion.div
            animate={{ rotate: [0, -5, 5, -5, 5, 0] }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-7xl"
          >
            {pct >= 0.8 ? "🏆" : pct >= 0.6 ? "⭐" : "📖"}
          </motion.div>

          <div className="space-y-2">
            <h2 className="text-4xl font-display font-bold">{t('quiz.score')}</h2>
            <p className="text-6xl font-bold text-aura-primary">{score}/{total}</p>
            <p className="text-white/40">+{xpGained} XP {language === 'bn' ? 'অর্জিত' : 'earned'}</p>
          </div>

          {badges.length > 0 && (
            <div className="flex flex-wrap justify-center gap-2">
              {badges.map((badge, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.2 }}
                  className="px-4 py-2 bg-aura-primary/20 border border-aura-primary/40 rounded-full text-sm font-bold text-aura-primary"
                >
                  {badge}
                </motion.div>
              ))}
            </div>
          )}

          <div className="flex gap-4 justify-center">
            <button
              onClick={() => { playClickSound(); setStep("selection"); setQuizData(null); }}
              className="flex items-center gap-2 px-6 py-3 bg-white/10 border border-white/20 rounded-xl font-bold hover:bg-white/20 transition-all"
            >
              <RotateCcw size={18} /> {t('quiz.playAgain')}
            </button>
            <button
              onClick={() => { playClickSound(); setStep("map"); setQuizData(null); }}
              className="flex items-center gap-2 px-6 py-3 bg-aura-primary text-white rounded-xl font-bold hover:bg-aura-primary/80 transition-all"
            >
              <Map size={18} /> {t('quiz.backHome')}
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return null;
}
