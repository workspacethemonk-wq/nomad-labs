"use client";

import { motion } from "framer-motion";
import { LayoutDashboard, Flame, Map, BellDot } from "lucide-react";

export default function Features() {
  const features = [
    {
      title: "Intelligence Dashboard",
      description:
        "Real-time analytics and visibility across the entire market to save you time and money.",
      icon: <LayoutDashboard size={24} />,
      color: "bg-primary/20",
    },
    {
      title: "Price Heatmap",
      description:
        "Visualize trends diagonally to identify the lowest fares effortlessly. Spot seasonal anomalies instantly.",
      icon: <Flame size={24} />,
      color: "bg-orange-500/20",
    },
    {
      title: "Route Comparison",
      description:
        "Find high-level analysis of business costs across different carrier routes for ultimate flexibility.",
      icon: <Map size={24} />,
      color: "bg-blue-500/20",
    },
    {
      title: "Smart Alerts",
      description:
        "Automated price monitoring delivered via WhatsApp / Email instantly. Never miss a price drop again.",
      icon: <BellDot size={24} />,
      color: "bg-purple-500/20",
    },
  ];

  return (
    <section id="features" className="py-24 px-6 max-w-7xl mx-auto">
      <div className="text-center mb-16 space-y-4">
        <span className="text-xs uppercase font-bold tracking-widest text-primary">
          Capabilities
        </span>
        <h2 className="text-4xl lg:text-5xl font-display font-bold">
          Intelligence at Your Fingertips
        </h2>
        <p className="text-foreground/60 max-w-2xl mx-auto">
          Our platform provides deep insights into the aviation market to save
          you time and money through advanced route forecasting.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {features.map((feature, idx) => (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            key={idx}
            className="group glass p-8 border hover:border-primary/50 transition-all duration-500 cursor-pointer overflow-hidden relative"
          >
            {/* Hover effect background */}
            <div className="absolute -inset-24 bg-primary/10 rounded-full blur-[100px] opacity-0 group-hover:opacity-100 transition-opacity" />

            <div className="relative z-10">
              <div
                className={`w-12 h-12 rounded-xl flex items-center justify-center mb-6 text-primary ${feature.color} border border-primary/20`}
              >
                {feature.icon}
              </div>
              <h3 className="text-2xl font-display font-bold mb-3">
                {feature.title}
              </h3>
              <p className="text-foreground/50 leading-relaxed font-sans text-sm mb-6">
                {feature.description}
              </p>

              <div className="w-full bg-background/50 rounded-xl border border-white/5 h-48 flex items-center justify-center overflow-hidden">
                <div className="w-[80%] h-[70%] bg-primary/5 rounded-lg border border-primary/10 animate-pulse relative">
                  {/* Dummy UI elements for card inner space */}
                  <div className="absolute top-4 left-4 w-12 h-2 bg-primary/20 rounded" />
                  <div className="absolute top-4 right-4 w-8 h-8 rounded-full bg-primary/10" />
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
