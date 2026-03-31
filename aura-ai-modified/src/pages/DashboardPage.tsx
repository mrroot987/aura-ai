import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Trophy, Star, Zap, BookOpen, Target, TrendingUp, Award, Crown, BarChart3, Users } from "lucide-react";
import { cn } from "@/src/lib/utils";
import { useLanguage } from "../context/LanguageContext";
import { useFirebase } from "../context/FirebaseContext";

const LEVEL_CONFIG = [
  { level: 1,  name: "Novice",      icon: "🌱", color: "#22c55e",  minScore: 0    },
  { level: 2,  name: "Learner",     icon: "📚", color: "#16a34a",  minScore: 100  },
  { level: 3,  name: "Student",     icon: "✏️", color: "#3b82f6",  minScore: 200  },
  { level: 4,  name: "Thinker",     icon: "🧠", color: "#2563eb",  minScore: 350  },
  { level: 5,  name: "Solver",      icon: "🔬", color: "#8b5cf6",  minScore: 550  },
  { level: 6,  name: "Scholar",     icon: "🎓", color: "#7c3aed",  minScore: 800  },
  { level: 7,  name: "Expert",      icon: "⚡", color: "#f59e0b",  minScore: 1100 },
  { level: 8,  name: "Prodigy",     icon: "🌟", color: "#d97706",  minScore: 1500 },
  { level: 9,  name: "Master",      icon: "🏆", color: "#ef4444",  minScore: 2000 },
  { level: 10, name: "Champion",    icon: "👑", color: "#dc2626",  minScore: 2700 },
  { level: 11, name: "Grandmaster", icon: "💎", color: "#06b6d4",  minScore: 3500 },
  { level: 12, name: "Legend",      icon: "🔥", color: "#0891b2",  minScore: 4500 },
  { level: 13, name: "Mythic",      icon: "🌌", color: "#a855f7",  minScore: 6000 },
  { level: 14, name: "Immortal",    icon: "⚜️", color: "#9333ea",  minScore: 8000 },
  { level: 15, name: "Eternal",     icon: "🌠", color: "#ec4899",  minScore: 11000},
];

function getLevelFromXP(xp: number) {
  for (let i = LEVEL_CONFIG.length - 1; i >= 0; i--) {
    if (xp >= LEVEL_CONFIG[i].minScore) return LEVEL_CONFIG[i];
  }
  return LEVEL_CONFIG[0];
}

// Mock leaderboard — in real app fetch from Firestore
const MOCK_LEADERS = [
  { name: "Rahim Islam",     xp: 8450, avatar: "RI" },
  { name: "Farida Akter",    xp: 6200, avatar: "FA" },
  { name: "Kabir Hossain",   xp: 5100, avatar: "KH" },
  { name: "Nusrat Jahan",    xp: 3800, avatar: "NJ" },
  { name: "Arif Chowdhury",  xp: 2950, avatar: "AC" },
  { name: "Mitu Begum",      xp: 2100, avatar: "MB" },
  { name: "Sajid Rahman",    xp: 1550, avatar: "SR" },
];

export default function DashboardPage() {
  const { t, language } = useLanguage();
  const { user } = useFirebase();

  const totalXP = parseInt(localStorage.getItem('aura-quiz-xp') || '0');
  const stats: any[] = JSON.parse(localStorage.getItem('aura-quiz-stats') || '[]');
  const completedLevels: number[] = JSON.parse(localStorage.getItem('aura-completed-levels') || '[]');
  const currentLevel = getLevelFromXP(totalXP);

  const totalQuizzes = stats.length;
  const avgScore = totalQuizzes > 0
    ? Math.round(stats.reduce((s, q) => s + (q.score / q.total) * 100, 0) / totalQuizzes)
    : 0;

  // Merge user into leaderboard
  const userName = user?.displayName?.split(' ')[0] || (language === 'bn' ? 'আপনি' : 'You');
  const myEntry = { name: userName + " (You)", xp: totalXP, avatar: userName.slice(0, 2).toUpperCase(), isMe: true };
  const allLeaders = [...MOCK_LEADERS, { ...myEntry }]
    .sort((a, b) => b.xp - a.xp)
    .slice(0, 10);

  return (
    <div className="relative min-h-screen pt-32 pb-20 px-6 max-w-5xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-10">

        {/* Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-4 py-2 glass rounded-full mb-4">
            <BarChart3 size={16} className="text-aura-primary" />
            <span className="text-xs font-bold uppercase tracking-widest text-aura-primary">
              {language === 'bn' ? 'লার্নিং ড্যাশবোর্ড' : 'Learning Dashboard'}
            </span>
          </div>
          <h1 className="text-5xl lg:text-7xl font-display font-bold aura-gradient">{t('dashboard.title')}</h1>
          <p className="text-white/40">{t('dashboard.subtitle')}</p>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {[
            { label: t('dashboard.totalQuizzes'), value: totalQuizzes, icon: BookOpen, color: "#8b5cf6" },
            { label: t('dashboard.avgScore'),     value: `${avgScore}%`, icon: Target,   color: "#22c55e" },
            { label: t('dashboard.currentLevel'), value: `Lv.${currentLevel.level}`, icon: Trophy, color: currentLevel.color },
          ].map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="glass-card flex items-center gap-5"
            >
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ background: `${stat.color}22` }}>
                <stat.icon size={26} style={{ color: stat.color }} />
              </div>
              <div>
                <p className="text-xs text-white/40 uppercase tracking-widest font-mono">{stat.label}</p>
                <p className="text-3xl font-bold mt-1">{stat.value}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Current Rank Card */}
        <div className="glass-card space-y-5">
          <div className="flex items-center gap-4">
            <span className="text-5xl">{currentLevel.icon}</span>
            <div className="flex-1">
              <p className="text-xs text-white/40 uppercase tracking-widest font-mono mb-1">{language === 'bn' ? 'আপনার বর্তমান র‍্যাংক' : 'Your Current Rank'}</p>
              <h3 className="text-2xl font-bold" style={{ color: currentLevel.color }}>
                Level {currentLevel.level} — {currentLevel.name}
              </h3>
              <p className="text-sm text-white/40 mt-1">{totalXP.toLocaleString()} XP {language === 'bn' ? 'অর্জিত' : 'earned'} • {completedLevels.length} {language === 'bn' ? 'লেভেল সম্পন্ন' : 'levels completed'}</p>
            </div>
            <div className="hidden sm:flex flex-wrap gap-2 max-w-xs">
              {LEVEL_CONFIG.map(l => (
                <div
                  key={l.level}
                  className={cn("w-7 h-7 rounded-full flex items-center justify-center text-sm border", 
                    completedLevels.includes(l.level) ? "border-green-500 bg-green-500/20" :
                    l.level === currentLevel.level ? "border-aura-primary bg-aura-primary/20" :
                    "border-white/10 bg-white/5"
                  )}
                  title={`Level ${l.level}: ${l.name}`}
                >
                  <span className="text-[10px]">{l.icon}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Activity */}
          <div className="glass-card space-y-5">
            <div className="flex items-center gap-3">
              <TrendingUp size={18} className="text-aura-primary" />
              <h3 className="font-bold uppercase tracking-widest text-sm">{t('dashboard.recentActivity')}</h3>
            </div>
            {stats.length === 0 ? (
              <p className="text-white/30 text-sm text-center py-8">{t('dashboard.noData')}</p>
            ) : (
              <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                {[...stats].reverse().slice(0, 8).map((s, i) => {
                  const pct = Math.round((s.score / s.total) * 100);
                  return (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="flex items-center gap-4 p-3 bg-white/5 border border-white/5 rounded-xl"
                    >
                      <div className={cn("w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold border",
                        pct >= 80 ? "bg-green-500/20 border-green-500/40 text-green-400" :
                        pct >= 60 ? "bg-yellow-500/20 border-yellow-500/40 text-yellow-400" :
                        "bg-red-500/20 border-red-500/40 text-red-400"
                      )}>
                        {pct}%
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{s.subject} — {s.class}</p>
                        <p className="text-xs text-white/30">Lv.{s.level} • {s.score}/{s.total} • +{s.xpGained} XP</p>
                      </div>
                      <div className="text-xs text-white/20">{new Date(s.date).toLocaleDateString()}</div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Leaderboard */}
          <div className="glass-card space-y-5">
            <div className="flex items-center gap-3">
              <Users size={18} className="text-aura-primary" />
              <h3 className="font-bold uppercase tracking-widest text-sm">{t('dashboard.leaderboard')}</h3>
            </div>
            <div className="space-y-3">
              {allLeaders.map((player: any, i) => {
                const lvl = getLevelFromXP(player.xp);
                const medals = ["🥇", "🥈", "🥉"];
                return (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className={cn(
                      "flex items-center gap-4 p-3 rounded-xl border",
                      player.isMe
                        ? "bg-aura-primary/10 border-aura-primary/30"
                        : "bg-white/5 border-white/5"
                    )}
                  >
                    <div className="w-8 text-center font-bold text-sm">
                      {i < 3 ? medals[i] : `#${i + 1}`}
                    </div>
                    <div className="w-9 h-9 rounded-full bg-aura-primary/20 border border-aura-primary/30 flex items-center justify-center text-xs font-bold text-aura-primary">
                      {player.avatar}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={cn("text-sm font-medium truncate", player.isMe && "text-aura-primary")}>{player.name}</p>
                      <p className="text-xs text-white/30">{lvl.icon} {lvl.name}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold" style={{ color: lvl.color }}>{player.xp.toLocaleString()}</p>
                      <p className="text-[10px] text-white/20">XP</p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
