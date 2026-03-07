"use client";

import { motion } from "framer-motion";

export default function Partners() {
  const partners = [
    "SKYBOUND",
    "OLDGLACIER",
    "ALTITUDE",
    "VIRTUALFLIGHT",
    "AVIONWORLD",
  ];

  return (
    <section className="py-12 px-6 border-y border-border/50 bg-background/50 backdrop-blur-sm overflow-hidden flex flex-col items-center justify-center gap-8">
      <p className="text-[10px] uppercase font-bold tracking-[0.35em] text-foreground/40 text-center">
        Trusted by 1M+ travel enthusiasts
      </p>

      <div className="flex flex-wrap items-center justify-center gap-12 lg:gap-24">
        {partners.map((partner, idx) => (
          <motion.span
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            key={idx}
            className="text-foreground/20 text-xl font-display font-black tracking-widest hover:text-primary/40 transition-colors"
          >
            {partner}
          </motion.span>
        ))}
      </div>
    </section>
  );
}
