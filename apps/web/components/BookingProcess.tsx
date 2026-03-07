"use client";

import { motion } from "framer-motion";
import { Plus, Minus } from "lucide-react";
import { useState } from "react";

export default function BookingProcess() {
  const [activeTab, setActiveTab] = useState(0);

  const steps = [
    {
      number: "01",
      title: "Connect Routes",
      description:
        "Define the routes or regions you want to study within the global airscape of over 8,000 routes.",
    },
    {
      number: "02",
      title: "Analyze Trends",
      description:
        "Our AI engine analyzes historical data and real-time market shifts to predict the best entry points.",
    },
    {
      number: "03",
      title: "Save & Fly",
      description:
        "Receive instant notifications and book directly through your preferred platform at the optimal price.",
    },
  ];

  return (
    <section id="how-it-works" className="py-24 px-6 bg-primary/5">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-16">
        <div className="flex-1 w-full relative">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            className="w-full h-[500px] glass overflow-hidden border-white/5 relative bg-black shadow-2xl rounded-2xl"
          >
            {/* Dummy Image Placeholder with animation */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,var(--color-primary)_0%,transparent_70%)] opacity-20" />
            <div className="flex items-center justify-center h-full">
              <div className="text-primary/20 text-6xl font-display font-black tracking-widest uppercase rotate-12 select-none">
                EFFORTLESS
              </div>
            </div>

            {/* Overlays */}
            <div className="absolute top-8 left-8 p-4 glass border-white/10 text-xs font-bold tracking-widest text-primary uppercase">
              Next Gen Flight Intel
            </div>
          </motion.div>
        </div>

        <div className="flex-1 w-full space-y-12">
          <div className="space-y-4">
            <span className="text-xs uppercase font-bold tracking-widest text-primary flex items-center gap-2 underline">
              <div className="w-1.5 h-1.5 rounded-full bg-primary" />
              Connectivity
            </span>
            <h2 className="text-4xl lg:text-5xl font-display font-bold max-w-lg">
              Effortless Ticket Booking Process: Simplifying Your Travel
            </h2>
          </div>

          <div className="space-y-6">
            {steps.map((step, idx) => (
              <div
                key={idx}
                className={`p-8 rounded-2xl transition-all duration-300 ${activeTab === idx ? "bg-background border border-primary/20 shadow-xl" : "bg-transparent border border-transparent"}`}
              >
                <button
                  onClick={() => setActiveTab(idx)}
                  className="w-full flex items-center justify-between text-left"
                >
                  <div className="flex items-center gap-6">
                    <span
                      className={`text-xl font-display font-black tracking-tight ${activeTab === idx ? "text-primary italic" : "text-foreground/20"}`}
                    >
                      {step.number}
                    </span>
                    <h3 className="text-2xl font-display font-bold">
                      {step.title}
                    </h3>
                  </div>
                  {activeTab === idx ? (
                    <Minus className="text-primary" />
                  ) : (
                    <Plus />
                  )}
                </button>
                {activeTab === idx && (
                  <motion.p
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="mt-4 text-foreground/50 text-sm leading-relaxed max-w-sm ml-12"
                  >
                    {step.description}
                  </motion.p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
