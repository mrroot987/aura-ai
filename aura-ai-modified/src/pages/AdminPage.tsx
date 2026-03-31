import { motion } from "motion/react";
import { Users, MessageSquare, Activity, ShieldCheck, Settings, Bell } from "lucide-react";
import { useEffect, useState } from "react";
import { db } from "../firebase";
import { collection, getCountFromServer } from "firebase/firestore";

export default function AdminPage() {
  const [stats, setStats] = useState({ users: 0, queries: 0, uptime: "99.9%" });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const usersRef = collection(db, "users");
        const snapshot = await getCountFromServer(usersRef);
        setStats(prev => ({ ...prev, users: snapshot.data().count }));
      } catch (error) {
        console.error("Error fetching admin stats:", error);
      }
    };

    fetchStats();
  }, []);

  return (
    <div className="pt-32 pb-20 px-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-12">
        <div>
          <h1 className="text-4xl font-display font-bold mb-2">Admin Dashboard</h1>
          <p className="text-white/40">System overview and analytics</p>
        </div>
        <div className="flex gap-4">
          <button className="p-3 glass rounded-xl hover:bg-white/10"><Bell size={20} /></button>
          <button className="p-3 glass rounded-xl hover:bg-white/10"><Settings size={20} /></button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
        <StatCard icon={<Users className="text-blue-400" />} label="Total Users" value={stats.users.toLocaleString()} />
        <StatCard icon={<MessageSquare className="text-aura-primary" />} label="AI Queries" value={stats.queries.toLocaleString()} />
        <StatCard icon={<Activity className="text-green-400" />} label="System Uptime" value={stats.uptime} />
      </div>

      {/* Recent Activity & Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="glass p-8 rounded-[32px]">
          <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
            <ShieldCheck size={20} className="text-aura-secondary" />
            Security Logs
          </h3>
          <div className="space-y-4">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
                <div className="flex items-center gap-4">
                  <div className="w-2 h-2 bg-green-500 rounded-full" />
                  <div>
                    <div className="text-sm font-medium">Successful login from 192.168.1.{i}</div>
                    <div className="text-xs text-white/40">2 minutes ago</div>
                  </div>
                </div>
                <div className="text-xs px-2 py-1 glass rounded-md">INFO</div>
              </div>
            ))}
          </div>
        </div>

        <div className="glass p-8 rounded-[32px]">
          <h3 className="text-xl font-bold mb-6">AI Performance</h3>
          <div className="h-64 flex items-end gap-2">
            {[40, 70, 45, 90, 65, 80, 55, 85, 60, 95].map((h, i) => (
              <motion.div
                key={i}
                initial={{ height: 0 }}
                animate={{ height: `${h}%` }}
                transition={{ delay: i * 0.1 }}
                className="flex-1 bg-gradient-to-t from-aura-primary/20 to-aura-primary rounded-t-lg"
              />
            ))}
          </div>
          <div className="flex justify-between mt-4 text-xs text-white/40">
            <span>00:00</span>
            <span>06:00</span>
            <span>12:00</span>
            <span>18:00</span>
            <span>23:59</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode, label: string, value: string }) {
  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className="glass p-8 rounded-[32px] border-white/5"
    >
      <div className="w-12 h-12 glass rounded-2xl flex items-center justify-center mb-6">
        {icon}
      </div>
      <div className="text-sm text-white/40 uppercase tracking-widest mb-1">{label}</div>
      <div className="text-3xl font-display font-bold">{value}</div>
    </motion.div>
  );
}
