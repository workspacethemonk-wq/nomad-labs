"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { User } from "@supabase/supabase-js";
import {
  LogOut,
  LayoutDashboard,
  PlaneTakeoff,
  BellRing,
  TrendingUp,
  CalendarDays,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";
import { motion } from "framer-motion";

const TRIPS_DATA = [
  { month: "Jan", flights: 2, spent: 450 },
  { month: "Feb", flights: 4, spent: 980 },
  { month: "Mar", flights: 3, spent: 650 },
  { month: "Apr", flights: 6, spent: 1400 },
  { month: "May", flights: 5, spent: 1100 },
  { month: "Jun", flights: 8, spent: 2100 },
];

const FARE_TRENDS = [
  { day: "Mon", price: 320 },
  { day: "Tue", price: 290 },
  { day: "Wed", price: 250 },
  { day: "Thu", price: 340 },
  { day: "Fri", price: 410 },
  { day: "Sat", price: 460 },
  { day: "Sun", price: 380 },
];

export default function DashboardPage() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const supabase = createClient();

  const [stats, setStats] = useState({ totalBookings: 0, activeReminders: 0 });

  useEffect(() => {
    const checkUser = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        router.push("/auth");
      } else {
        setUser(session.user);
        // Fetch real stats
        try {
          const res = await fetch(
            `http://localhost:8001/stats?userId=${session.user.id}`,
          );
          if (res.ok) {
            const data = await res.json();
            setStats(data);
          }
        } catch (e) {
          console.error("Failed to fetch stats:", e);
        }
      }
      setLoading(false);
    };

    checkUser();

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (!session) {
          router.push("/auth");
        } else {
          setUser(session.user);
        }
      },
    );

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, [router, supabase]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/auth");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6">
        <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col pt-24 pb-12 px-6 relative overflow-hidden">
      {/* Antigravity Decorators */}
      <div className="absolute top-0 -left-64 w-[800px] h-[800px] bg-primary/10 rounded-full blur-[120px] mix-blend-screen pointer-events-none" />
      <div className="absolute top-1/2 -right-64 w-[600px] h-[600px] bg-blue-500/10 rounded-full blur-[100px] mix-blend-screen pointer-events-none" />

      <div className="max-w-7xl mx-auto w-full z-10">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-12 gap-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-1"
          >
            <h1 className="text-4xl font-display font-bold text-foreground">
              Command Center
            </h1>
            <p className="text-foreground/50 font-medium">
              Welcome back,{" "}
              <span className="text-primary">
                {user?.user_metadata?.full_name || user?.email}
              </span>
            </p>
          </motion.div>
        </div>

        {/* BENTO GRID */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {/* STATS CARDS */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="md:col-span-1 glass p-6 rounded-3xl border border-white/10 hover:border-primary/30 transition-all shadow-xl shadow-black/20 hover:-translate-y-2 group"
          >
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                <PlaneTakeoff size={24} />
              </div>
              <div>
                <p className="text-foreground/40 text-xs font-bold uppercase tracking-widest">
                  Total Flights
                </p>
                <h3 className="text-3xl font-display font-bold">
                  {stats.totalBookings}
                </h3>
              </div>
            </div>
            <div className="text-xs text-green-400 font-bold flex items-center gap-1 bg-green-400/10 inline-flex px-2 py-1 rounded-full">
              <TrendingUp size={12} />
              Confirmed manifests
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="md:col-span-1 glass p-6 rounded-3xl border border-white/10 hover:border-blue-400/30 transition-all shadow-xl shadow-black/20 hover:-translate-y-2 group"
          >
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-400 group-hover:scale-110 transition-transform">
                <BellRing size={24} />
              </div>
              <div>
                <p className="text-foreground/40 text-xs font-bold uppercase tracking-widest">
                  Active Trackers
                </p>
                <h3 className="text-3xl font-display font-bold">
                  {stats.activeReminders}
                </h3>
              </div>
            </div>
            <div className="text-xs text-blue-400 font-bold flex items-center gap-1 bg-blue-400/10 inline-flex px-2 py-1 rounded-full">
              Market surveillance active
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="md:col-span-2 lg:col-span-2 glass p-6 rounded-3xl border border-white/10 hover:border-white/20 transition-all shadow-xl shadow-black/20"
          >
            <h3 className="text-xs uppercase tracking-widest text-foreground/40 font-bold mb-6 flex items-center gap-2">
              <CalendarDays size={14} />
              Recent Trajectory (Flight Volume)
            </h3>
            <div className="h-32 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={TRIPS_DATA}>
                  <XAxis
                    dataKey="month"
                    stroke="rgba(255,255,255,0.2)"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: "rgba(255,255,255,0.05)" }}
                    contentStyle={{
                      backgroundColor: "rgba(0,0,0,0.8)",
                      border: "1px solid rgba(255,255,255,0.1)",
                      borderRadius: "12px",
                    }}
                  />
                  <Bar
                    dataKey="flights"
                    fill="var(--color-primary)"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* MAIN GRAPH */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="md:col-span-3 lg:col-span-4 glass p-8 rounded-3xl border border-white/10 hover:border-primary/20 transition-all shadow-2xl shadow-black/40"
          >
            <h3 className="text-xs uppercase tracking-widest text-foreground/40 font-bold mb-2 flex items-center gap-2">
              <TrendingUp size={14} />
              Market Volatility & Tracked Routes
            </h3>
            <p className="text-foreground/60 text-sm mb-8">
              Aggregated fare tracking across your selected destinations (7-day
              window)
            </p>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={FARE_TRENDS}>
                  <defs>
                    <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="5%"
                        stopColor="var(--color-primary)"
                        stopOpacity={0.4}
                      />
                      <stop
                        offset="95%"
                        stopColor="var(--color-primary)"
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="day"
                    stroke="rgba(255,255,255,0.2)"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="rgba(255,255,255,0.2)"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(value) => `$${value}`}
                  />
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgba(255,255,255,0.05)"
                    vertical={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "rgba(0,0,0,0.8)",
                      border: "1px solid rgba(255,255,255,0.1)",
                      borderRadius: "12px",
                    }}
                    itemStyle={{ color: "var(--color-primary)" }}
                  />
                  <Area
                    type="monotone"
                    dataKey="price"
                    stroke="var(--color-primary)"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#colorPrice)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
