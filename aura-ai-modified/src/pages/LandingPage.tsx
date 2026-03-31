import { motion } from "motion/react";
import { ArrowRight, BookOpen, Brain, Sparkles, Image as ImageIcon, Zap, ShieldCheck, GraduationCap, Clock, Search, Globe, FileText, Target, User, Mail } from "lucide-react";
import { Link } from "react-router-dom";
import Character from "../components/Character";
import { useLanguage } from "../context/LanguageContext";

export default function LandingPage() {
  const { t } = useLanguage();
  return (
    <div className="relative min-h-screen">
      {/* Background Vertical Lines (AirLume Style) */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden opacity-20">
        <div className="absolute inset-0 flex justify-around">
          {[...Array(10)].map((_, i) => (
            <div key={i} className="w-px h-full bg-gradient-to-b from-transparent via-aura-primary/50 to-transparent" />
          ))}
        </div>
      </div>

      {/* Hero Section */}
      <section className="relative pt-40 pb-20 px-6 max-w-7xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 px-4 py-2 glass rounded-full mb-8"
        >
          <span className="text-xs font-bold uppercase tracking-widest text-aura-primary">{t('landing.badge')}</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-6xl lg:text-8xl font-display font-bold leading-tight mb-8"
        >
          {t('landing.title1')} <br />
          <span className="aura-gradient italic">{t('landing.title2')}</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-xl text-white/40 max-w-2xl mx-auto mb-12"
        >
          {t('landing.subtitle')}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="flex justify-center gap-4"
        >
          <Link to="/chat" className="btn-primary flex items-center gap-2">
            {t('landing.cta')} <ArrowRight size={20} />
          </Link>
        </motion.div>

        {/* Floating Cards (AirLume Style) */}
        <div className="relative mt-20 max-w-5xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Points Card */}
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 }}
              className="glass-card p-6 text-left relative overflow-hidden group"
            >
              <div className="absolute -top-10 -right-10 w-32 h-32 bg-aura-primary/10 blur-3xl rounded-full group-hover:bg-aura-primary/20 transition-colors" />
              <div className="text-xs font-bold text-white/40 mb-2 uppercase tracking-widest">Your Aura Points</div>
              <div className="text-4xl font-display font-bold mb-4">13,200 <span className="text-xs bg-aura-primary/20 text-aura-primary px-2 py-1 rounded-full ml-2">Ready</span></div>
              <div className="flex items-center gap-2 text-xs text-white/60">
                <Sparkles size={14} className="text-aura-secondary" />
                <span>Next Reward: $20 off at 900 pts</span>
              </div>
            </motion.div>

            {/* Smart Search Card */}
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="glass-card p-6 text-center border-aura-primary/30 shadow-[0_0_50px_rgba(139,92,246,0.1)]"
            >
              <div className="text-xs font-bold text-aura-primary mb-4 uppercase tracking-widest">Aura Smart Search</div>
              <div className="text-2xl font-bold mb-2">Scanning 500+ <br /> Textbooks In Real-Time</div>
              <div className="flex items-center justify-center gap-4 mt-6">
                <div className="w-16 h-16 rounded-full border-4 border-aura-primary flex items-center justify-center font-bold text-xl">94%</div>
                <div className="text-left text-xs text-white/40">
                  Knowledge expected to grow <br /> for SSC exam in three days 🔥
                </div>
              </div>
              <div className="mt-8 rounded-2xl overflow-hidden border border-white/10">
                <img src="https://picsum.photos/seed/study/400/200" alt="Study" className="w-full h-32 object-cover opacity-50" />
              </div>
            </motion.div>

            {/* Best Deal Card */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.7 }}
              className="glass-card p-6 text-left border-aura-accent/30"
            >
              <div className="flex items-center gap-2 text-xs font-bold text-aura-accent mb-4 uppercase tracking-widest">
                <Zap size={14} /> Best Study Plan Found
              </div>
              <div className="text-sm text-white/40 mb-1">Last Update</div>
              <div className="text-2xl font-bold mb-4">Physics {"->"} Math <br /> Only 2 Hours</div>
              <div className="text-xs text-white/60">Saved 28% Using AI Prediction</div>
              <div className="mt-6 flex justify-end">
                <div className="w-10 h-10 glass rounded-full flex items-center justify-center text-aura-accent">
                  <ArrowRight size={18} />
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* AI Features Section */}
      <section className="py-32 px-6 max-w-7xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          className="mb-20"
        >
          <div className="text-xs font-bold text-aura-primary uppercase tracking-[0.3em] mb-4">AI Features Section</div>
          <h2 className="text-5xl lg:text-7xl font-display font-bold mb-6">
            AI-Powered Features, Learning <br />
            Effortless With Aura
          </h2>
          <p className="text-white/40 max-w-2xl mx-auto">
            enjoy seamless learning, smarter study predictions, and personalized rewards powered by aura's ai for smoother journeys.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <FeatureCard 
            icon={<Brain size={24} />} 
            title="Real-Time Study Predictions" 
            desc="know when to study to get the best results."
          />
          <FeatureCard 
            icon={<Target size={24} />} 
            title="Smart Route Optimization" 
            desc="ai suggests faster, cheaper, or more comfortable routes."
          />
          <FeatureCard 
            icon={<Sparkles size={24} />} 
            title="Dynamic Loyalty Points Tracking" 
            desc="see your points grow live as you fly and book."
          />
          <FeatureCard 
            icon={<Clock size={24} />} 
            title="Personalized Study Alerts" 
            desc="get alerts for price drops on favorite routes."
          />
          <FeatureCard 
            icon={<Zap size={24} />} 
            title="Integrated Rewards Redemption" 
            desc="use points for discounts without leaving the site."
          />
          <FeatureCard 
            icon={<Globe size={24} />} 
            title="Textbook Comparison Engine" 
            desc="compare 200+ textbooks in seconds for the best deal."
          />
          <FeatureCard 
            icon={<GraduationCap size={24} />} 
            title="Seat & Service Recommendations" 
            desc="ai suggests best seats based on your preferences."
          />
          <FeatureCard 
            icon={<ShieldCheck size={24} />} 
            title="Secure One-Click Checkout" 
            desc="book flights quickly with secure ai payments."
          />
        </div>
      </section>

      {/* Footer / Bottom Section */}
      <footer className="py-20 px-6 border-t border-white/5 text-center">
        <div className="flex flex-col items-center gap-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-aura-primary flex items-center justify-center text-white shadow-lg">
              <Brain size={24} />
            </div>
            <span className="text-2xl font-display font-bold tracking-tighter">Aura.Ai</span>
          </div>
          <div className="flex gap-8 text-sm text-white/40 font-medium">
            <Link to="/" className="hover:text-white transition-colors">Home</Link>
            <Link to="/info" className="hover:text-white transition-colors">Features</Link>
            <Link to="/research" className="hover:text-white transition-colors">Research</Link>
            <Link to="/profile" className="hover:text-white transition-colors">Portfolio</Link>
          </div>
          <div className="text-xs text-white/20 uppercase tracking-widest font-bold">
            © 2026 Aura.Ai • HAMIDA JANNAT
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) {
  return (
    <motion.div
      whileHover={{ y: -10 }}
      className="glass-card p-8 text-left group cursor-pointer"
    >
      <div className="w-12 h-12 glass rounded-2xl flex items-center justify-center text-aura-primary mb-6 group-hover:bg-aura-primary group-hover:text-white transition-all duration-500">
        {icon}
      </div>
      <h3 className="text-xl font-bold mb-4 leading-tight">{title}</h3>
      <p className="text-sm text-white/40 mb-6 leading-relaxed">{desc}</p>
      <button className="text-xs font-bold uppercase tracking-widest text-white/60 flex items-center gap-2 hover:text-aura-primary transition-colors">
        Learn more <ArrowRight size={14} />
      </button>
    </motion.div>
  );
}
