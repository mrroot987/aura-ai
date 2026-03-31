import { useState } from "react";
import { motion } from "motion/react";
import { User, Mail, GraduationCap, Target, Camera, Save, Sparkles, Globe } from "lucide-react";
import { useFirebase } from "../context/FirebaseContext";
import { useLanguage } from "../context/LanguageContext";
import { cn } from "@/src/lib/utils";

export default function ProfilePage() {
  const { user } = useFirebase();
  const { language, setLanguage, t } = useLanguage();
  const [profile, setProfile] = useState({
    name: user?.displayName || "Student Name",
    email: user?.email || "student@example.com",
    education: "HSC 2nd Year",
    interests: "Physics, Mathematics, Astronomy",
    goals: "Wants to be an Aerospace Engineer",
    bio: "I am a passionate student who loves to explore the mysteries of the universe."
  });

  const handleSave = () => {
    alert(language === 'bn' ? "প্রোফাইল সেভ হয়েছে! অরা এখন আপনাকে আরও ভালো বুঝবে।" : "Profile saved! Aura will now understand you better.");
  };

  return (
    <div className="relative min-h-screen">
      {/* Background Vertical Lines */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden opacity-10">
        <div className="absolute inset-0 flex justify-around">
          {[...Array(10)].map((_, i) => (
            <div key={i} className="w-px h-full bg-gradient-to-b from-transparent via-aura-primary/50 to-transparent" />
          ))}
        </div>
      </div>

      <div className="relative pt-32 pb-20 px-6 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-12"
        >
          <div className="text-center space-y-4">
            <h1 className="text-5xl lg:text-7xl font-display font-bold aura-gradient">{t('profile.title')}</h1>
            <p className="text-white/40 max-w-xl mx-auto">{t('profile.subtitle')}</p>
          </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Profile Image Card */}
          <div className="md:col-span-1">
            <div className="glass-card flex flex-col items-center gap-6">
              <div className="relative group">
                <div className="w-32 h-32 rounded-full overflow-hidden border-2 border-aura-primary/50 glow">
                  <img 
                    src={user?.photoURL || "https://picsum.photos/seed/student/200/200"} 
                    alt="Profile" 
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <button className="absolute bottom-0 right-0 p-2 bg-aura-primary rounded-full text-white shadow-lg opacity-0 group-hover:opacity-100 transition-opacity">
                  <Camera size={16} />
                </button>
              </div>
              <div className="text-center">
                <h3 className="font-bold text-xl">{profile.name}</h3>
                <p className="text-white/40 text-sm">{profile.email}</p>
              </div>
              <div className="w-full pt-4 border-t border-white/5">
                <div className="flex items-center justify-between text-xs font-bold uppercase tracking-widest text-aura-primary mb-2">
                  <span>{t('profile.aiPersonalization')}</span>
                  <span>90%</span>
                </div>
                <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: "90%" }}
                    className="h-full bg-aura-primary"
                  />
                </div>
              </div>

              {/* Language Toggle */}
              <div className="w-full pt-4 border-t border-white/5">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-white/40 mb-3">
                  <Globe size={12} />
                  <span>{t('profile.language')}</span>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setLanguage('en')}
                    className={cn(
                      "flex-1 py-2.5 rounded-xl text-sm font-bold transition-all border",
                      language === 'en'
                        ? "bg-aura-primary text-white border-aura-primary shadow-[0_0_20px_rgba(139,92,246,0.3)]"
                        : "bg-white/5 text-white/40 border-white/10 hover:border-white/30"
                    )}
                  >
                    🇬🇧 English
                  </button>
                  <button
                    onClick={() => setLanguage('bn')}
                    className={cn(
                      "flex-1 py-2.5 rounded-xl text-sm font-bold transition-all border",
                      language === 'bn'
                        ? "bg-aura-primary text-white border-aura-primary shadow-[0_0_20px_rgba(139,92,246,0.3)]"
                        : "bg-white/5 text-white/40 border-white/10 hover:border-white/30"
                    )}
                  >
                    🇧🇩 বাংলা
                  </button>
                </div>
                {language === 'bn' && (
                  <motion.p
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-[10px] text-aura-primary/60 text-center mt-2"
                  >
                    ✓ বাংলা মোড সক্রিয়
                  </motion.p>
                )}
              </div>
            </div>
          </div>

          {/* Profile Details Card */}
          <div className="md:col-span-2 space-y-6">
            <div className="glass-card space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-white/40 flex items-center gap-2">
                    <User size={12} /> {t('profile.name')}
                  </label>
                  <input 
                    type="text" 
                    value={profile.name}
                    onChange={(e) => setProfile({...profile, name: e.target.value})}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-aura-primary transition-colors"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-white/40 flex items-center gap-2">
                    <GraduationCap size={12} /> {t('profile.education')}
                  </label>
                  <input 
                    type="text" 
                    value={profile.education}
                    onChange={(e) => setProfile({...profile, education: e.target.value})}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-aura-primary transition-colors"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-white/40 flex items-center gap-2">
                  <Sparkles size={12} /> {t('profile.interests')}
                </label>
                <input 
                  type="text" 
                  value={profile.interests}
                  onChange={(e) => setProfile({...profile, interests: e.target.value})}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-aura-primary transition-colors"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-white/40 flex items-center gap-2">
                  <Target size={12} /> {t('profile.goals')}
                </label>
                <input 
                  type="text" 
                  value={profile.goals}
                  onChange={(e) => setProfile({...profile, goals: e.target.value})}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-aura-primary transition-colors"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-white/40 flex items-center gap-2">
                  {t('profile.bio')}
                </label>
                <textarea 
                  rows={4}
                  value={profile.bio}
                  onChange={(e) => setProfile({...profile, bio: e.target.value})}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-aura-primary transition-colors resize-none"
                />
              </div>

              <button 
                onClick={handleSave}
                className="btn-primary w-full flex items-center justify-center gap-2"
              >
                <Save size={18} /> {t('profile.save')}
              </button>
            </div>
          </div>
        </div>
      </motion.div>
      </div>
    </div>
  );
}
