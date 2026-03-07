"use client";

import { motion } from "framer-motion";
import { Check, MoveRight } from "lucide-react";

export default function Pricing() {
  const plans = [
    {
      name: "Explorer",
      price: "0",
      features: [
        "3 Active Route Tracks",
        "Email Notifications",
        "7 Day Historical Data",
      ],
      cta: "Start for Free",
      highlight: false,
    },
    {
      name: "Business Class",
      price: "29",
      features: [
        "Unlimited Route Tracks",
        "WhatsApp & Push Alerts",
        "12 Month Price Snapshots",
        "Priority AI Predictions",
      ],
      cta: "Select Business Class",
      highlight: true,
    },
    {
      name: "First Class",
      price: "99",
      features: [
        "Wholesale Access",
        "API Integration",
        "Dedicated Support",
        "Custom Data Export",
      ],
      cta: "Contact Sales",
      highlight: false,
    },
  ];

  return (
    <section
      id="pricing"
      className="py-24 px-6 bg-background relative overflow-hidden"
    >
      <div className="text-center mb-16 space-y-4">
        <h2 className="text-4xl lg:text-5xl font-display font-bold">
          Simple, Transparent Pricing
        </h2>
        <p className="text-foreground/40 max-w-lg mx-auto">
          Choose the plan that fits your travel frequency. No hidden fees,
          cancel anytime.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-8 max-w-7xl mx-auto">
        {plans.map((plan, idx) => (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            key={idx}
            className={`glass relative p-8 flex flex-col justify-between border ${plan.highlight ? "border-primary/50 bg-primary/5" : "border-white/5"} overflow-hidden`}
          >
            {plan.highlight && (
              <div className="absolute top-0 right-0 bg-primary px-3 py-1 text-background text-[10px] font-bold uppercase tracking-widest rounded-bl-xl">
                Most Popular
              </div>
            )}

            <div>
              <span className="text-xs uppercase font-bold tracking-widest text-foreground/40 mb-4 block">
                {plan.name}
              </span>
              <div className="flex items-baseline gap-1 mb-8">
                <span className="text-4xl font-display font-black tracking-tight">
                  ${plan.price}
                </span>
                <span className="text-sm text-foreground/40">/ mo</span>
              </div>

              <ul className="space-y-4 mb-8">
                {plan.features.map((feature, fidx) => (
                  <li
                    key={fidx}
                    className="flex items-center gap-3 text-sm text-foreground/60"
                  >
                    <Check size={16} className="text-primary" />
                    {feature}
                  </li>
                ))}
              </ul>
            </div>

            <button
              className={`w-full py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${plan.highlight ? "bg-primary text-background hover:opacity-90" : "border border-foreground/10 hover:bg-foreground/5"}`}
            >
              {plan.cta}
              <MoveRight size={18} />
            </button>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
