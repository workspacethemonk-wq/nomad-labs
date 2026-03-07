"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { User } from "@supabase/supabase-js";
import {
  Building2,
  Calendar,
  PlaneTakeoff,
  Search,
  CreditCard,
  Ticket,
} from "lucide-react";
import { motion } from "framer-motion";

export default function BookingsPage() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const supabase = createClient();

  const [bookings, setBookings] = useState<any[]>([]);

  useEffect(() => {
    const checkUser = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) {
        router.push("/auth");
      } else {
        setUser(session.user);
        // Fetch real bookings
        try {
          const res = await fetch(
            `http://localhost:8001/bookings?userId=${session.user.id}`,
          );
          if (res.ok) {
            const data = await res.json();
            setBookings(data);
          }
        } catch (e) {
          console.error("Failed to fetch bookings:", e);
        }
      }
      setLoading(false);
    };
    checkUser();
  }, [router, supabase]);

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
      <div className="absolute top-1/4 -right-32 w-96 h-96 bg-primary/5 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 -left-32 w-96 h-96 bg-blue-500/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-5xl mx-auto w-full z-10">
        <div className="mb-12">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-2"
          >
            <h1 className="text-4xl font-display font-bold text-foreground">
              Flight Manifest
            </h1>
            <p className="text-foreground/50">
              Your active and past flight reservations
            </p>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 gap-6">
          {bookings.length > 0 ? (
            bookings.map((booking, index) => (
              <motion.div
                key={booking.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -5, transition: { duration: 0.2 } }}
                className="glass p-6 rounded-3xl border border-white/10 hover:border-primary/30 transition-all shadow-xl shadow-black/20 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden group"
              >
                {/* Decorative Accent */}
                <div className="absolute top-0 left-0 w-2 h-full bg-primary/20 group-hover:bg-primary transition-colors" />

                <div className="flex flex-1 w-full items-center gap-6">
                  <div className="hidden md:flex w-16 h-16 rounded-2xl bg-foreground/5 items-center justify-center text-primary border border-foreground/5">
                    <Ticket size={28} />
                  </div>

                  <div className="flex-1 flex items-center justify-between w-full">
                    <div className="flex items-center gap-4 flex-1">
                      <div className="text-center">
                        <p className="text-3xl font-display font-bold">
                          {booking.origin}
                        </p>
                      </div>
                      <div className="flex-1 flex flex-col items-center px-4 relative">
                        <div className="w-full h-px bg-white/10 absolute top-1/2 -translate-y-1/2" />
                        <PlaneTakeoff
                          size={20}
                          className="text-primary relative z-10 bg-background/50 px-1 rounded-full"
                        />
                      </div>
                      <div className="text-center">
                        <p className="text-3xl font-display font-bold">
                          {booking.destination}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col md:flex-row items-center gap-6 md:gap-12 w-full md:w-auto mt-4 md:mt-0 pt-4 md:pt-0 border-t border-white/5 md:border-t-0">
                  <div className="flex md:flex-col items-center md:items-end justify-between w-full gap-2">
                    <p className="text-foreground/40 text-xs uppercase tracking-widest font-bold flex items-center gap-1">
                      <Calendar size={12} /> Departure
                    </p>
                    <p className="font-mono text-sm">
                      {new Date(booking.date).toLocaleDateString(undefined, {
                        month: "long",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </p>
                  </div>

                  <div className="flex md:flex-col items-center md:items-end justify-between w-full gap-2">
                    <p className="text-foreground/40 text-xs uppercase tracking-widest font-bold flex items-center gap-1">
                      <CreditCard size={12} /> Price
                    </p>
                    <p className="text-xl font-bold text-primary">
                      ${parseFloat(booking.price).toFixed(2)}
                    </p>
                  </div>

                  <div className="w-full md:w-32 flex justify-end">
                    <span className="px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest border bg-green-500/10 text-green-400 border-green-500/20">
                      Confirmed
                    </span>
                  </div>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="flex flex-col items-center justify-center p-20 glass rounded-3xl border border-white/5">
              <div className="w-20 h-20 rounded-full bg-white/5 mb-6 flex items-center justify-center text-foreground/20">
                <Ticket size={40} />
              </div>
              <h3 className="text-xl font-bold mb-2">No active missions</h3>
              <p className="text-foreground/40 text-center max-w-xs">
                Your flight manifest is empty. Start tracking routes to
                initialize your first mission.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
