"use client";

import { motion } from "framer-motion";
import { Play, MapPin, Calendar, Users, MoveRight } from "lucide-react";

export default function Hero() {
  return (
    <section className="relative min-h-screen pt-32 pb-16 px-6 overflow-hidden bg-background">
      {/* Background Decorative Blur */}
      <div className="absolute top-1/4 -left-32 w-96 h-96 bg-primary/20 rounded-full blur-[100px] animate-pulse" />
      <div className="absolute -bottom-32 -right-32 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[120px]" />

      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-16">
        <div className="flex-1 text-center lg:text-left z-10">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-5xl lg:text-7xl font-display font-bold leading-[1.1] mb-6 tracking-tight text-foreground"
          >
            Fly <span className="text-primary italic">Smarter</span> with <br />
            <span className="heading-gradient underline decoration-primary/30 underline-offset-4">
              Data-Driven
            </span>{" "}
            <br />
            Intelligence
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg lg:text-xl text-foreground/60 max-w-2xl mb-10 leading-relaxed font-sans"
          >
            Experience the power of premium flight fare intelligence. Track,
            analyze, and predict price drops with precision using our
            proprietary AI engine.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4"
          >
            <button className="px-8 py-4 bg-primary text-background rounded-full font-bold text-lg hover:shadow-lg hover:shadow-primary/20 transition-all">
              Get Started Now
            </button>
            <button className="flex items-center gap-3 px-8 py-4 border border-foreground/10 rounded-full font-bold text-lg text-foreground/80 hover:bg-foreground/5 transition-all">
              <div className="w-8 h-8 rounded-full bg-foreground/10 flex items-center justify-center">
                <Play size={16} fill="currentColor" />
              </div>
              Watch Demo
            </button>
          </motion.div>
        </div>

        {/* Floating Fare Card Widget */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, x: 50 }}
          animate={{ opacity: 1, scale: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="flex-1 w-full max-w-md relative"
        >
          <div className="glass p-8 relative z-10 border-white/10 shadow-2xl">
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest text-primary font-bold">
                  From
                </label>
                <div className="flex items-center gap-3 p-3 bg-background/50 rounded-xl border border-white/5">
                  <MapPin size={18} className="text-primary" />
                  <span className="text-sm font-medium">Bhubaneswar (BBI)</span>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest text-primary font-bold">
                  To
                </label>
                <div className="flex items-center gap-3 p-3 bg-background/50 rounded-xl border border-white/5">
                  <MapPin size={18} className="text-primary" />
                  <span className="text-sm font-medium">
                    Changi Airport (SIN)
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest text-foreground/40 font-bold">
                    Departure
                  </label>
                  <div className="flex items-center gap-2 p-3 bg-background/50 rounded-xl border border-white/5">
                    <Calendar size={16} className="text-foreground/40" />
                    <span className="text-xs font-semibold">Tue, 2 Apr</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest text-foreground/40 font-bold">
                    Travelers
                  </label>
                  <div className="flex items-center gap-2 p-3 bg-background/50 rounded-xl border border-white/5">
                    <Users size={16} className="text-foreground/40" />
                    <span className="text-xs font-semibold">2 Adults</span>
                  </div>
                </div>
              </div>

              <button className="w-full py-4 bg-primary text-background rounded-xl font-bold text-base hover:opacity-90 transition-opacity flex items-center justify-center gap-2">
                Search Ticket
                <MoveRight size={18} />
              </button>
            </div>
          </div>

          {/* Antigravity floating element */}
          <motion.div
            animate={{
              y: [0, -20, 0],
              rotate: [0, 2, 0],
            }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="absolute -top-12 -right-12 glass px-4 py-3 border-primary/20 shadow-lg text-primary shadow-primary/10 z-20"
          >
            <div className="flex flex-col">
              <span className="text-[10px] uppercase font-bold tracking-tighter">
                Price Prediction
              </span>
              <span className="text-lg font-bold">-24% Expected</span>
              <div className="h-1 w-full bg-primary/20 rounded-full mt-1">
                <div className="h-full w-3/4 bg-primary rounded-full animate-pulse" />
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
