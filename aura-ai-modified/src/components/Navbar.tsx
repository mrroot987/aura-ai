import { Link, useLocation } from "react-router-dom";
import { motion } from "motion/react";
import { Sparkles, LayoutDashboard, MessageSquare, Home, LogIn, LogOut, User, BookOpen, UserCircle, Gamepad2 } from "lucide-react";
import { cn } from "@/src/lib/utils";
import { useFirebase } from "../context/FirebaseContext";
import { useLanguage } from "../context/LanguageContext";

export default function Navbar() {
  const location = useLocation();
  const { user, login, logout, loading } = useFirebase();
  const { t } = useLanguage();

  if (location.pathname === "/chat") return null;

  const navItems = [
    { path: "/", label: t('nav.home'), icon: Home },
    { path: "/chat", label: t('nav.chat'), icon: MessageSquare },
    { path: "/quiz", label: t('nav.quiz'), icon: Gamepad2 },
    { path: "/research", label: t('nav.research'), icon: BookOpen },
    { path: "/dashboard", label: t('nav.dashboard'), icon: LayoutDashboard },
    { path: "/profile", label: t('nav.portfolio'), icon: UserCircle },
    ...(user?.role === 'admin' ? [{ path: "/admin", label: t('nav.admin'), icon: LayoutDashboard }] : []),
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 flex justify-center p-6 pointer-events-none">
      <div className="flex items-center gap-2 p-2 glass rounded-full pointer-events-auto">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;
          
          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "relative flex items-center gap-2 px-4 py-2 rounded-full transition-all duration-300",
                isActive ? "text-white" : "text-white/50 hover:text-white/80"
              )}
            >
              {isActive && (
                <motion.div
                  layoutId="nav-pill"
                  className="absolute inset-0 bg-white/10 rounded-full"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                />
              )}
              <Icon size={18} />
              <span className="text-sm font-medium">{item.label}</span>
            </Link>
          );
        })}

        <div className="w-px h-6 bg-white/10 mx-2" />

        {!loading && (
          user ? (
            <div className="flex items-center gap-3 pl-2 pr-1">
              <div className="flex items-center gap-2">
                {user.photoURL ? (
                  <img src={user.photoURL} alt={user.displayName || ""} className="w-8 h-8 rounded-full border border-white/20" referrerPolicy="no-referrer" />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-aura-primary/20 flex items-center justify-center border border-white/20">
                    <User size={14} className="text-aura-primary" />
                  </div>
                )}
                <span className="text-xs font-medium text-white/80 hidden sm:inline-block max-w-[100px] truncate">
                  {user.displayName?.split(' ')[0]}
                </span>
              </div>
              <button
                onClick={logout}
                className="p-2 text-white/50 hover:text-red-400 transition-colors rounded-full hover:bg-white/5"
                title="Logout"
              >
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <button
              onClick={login}
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-aura-primary text-white hover:bg-aura-primary/80 transition-all text-sm font-medium"
            >
              <LogIn size={16} />
              <span>{t('nav.login')}</span>
            </button>
          )
        )}
      </div>
    </nav>
  );
}
