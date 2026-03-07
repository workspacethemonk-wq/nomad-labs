"use client";

import { motion } from "framer-motion";

export default function Testimonials() {
  const reviews = [
    {
      text: "Fares have been incredibly cheaper since I started tracking my routes here. Fast visibility and amazing alerts.",
      name: "Darah Miller",
      role: "Global Travel Consultant",
    },
    {
      text: "The 12-month snapshots are a game changer. I've saved thousands on business flights just by shifting my dates by three days.",
      name: "James Hurley",
      role: "Logistics Manager",
    },
  ];

  return (
    <section className="py-24 px-6 max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-16">
      <div className="flex-1 space-y-12">
        <div className="space-y-4">
          <h2 className="text-4xl lg:text-5xl font-display font-bold">
            What our power users are saying
          </h2>
        </div>

        <div className="space-y-6">
          {reviews.map((review, idx) => (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              key={idx}
              className="glass p-8 border hover:border-primary/20 transition-all duration-300 relative group"
            >
              <div className="absolute top-0 left-0 w-1 h-full bg-primary/20 group-hover:bg-primary transition-colors" />
              <p className="text-foreground/80 font-sans italic relative z-10 mb-6 text-lg leading-relaxed">
                "{review.text}"
              </p>
              <div className="flex items-center gap-4 relative z-10">
                <div className="w-12 h-12 rounded-full bg-primary/10 overflow-hidden border border-primary/20 flex items-center justify-center">
                  <span className="text-primary font-bold">
                    {review.name[0]}
                  </span>
                </div>
                <div>
                  <h4 className="font-bold text-sm">{review.name}</h4>
                  <p className="text-[10px] uppercase font-bold tracking-widest text-foreground/40">
                    {review.role}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        whileInView={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8 }}
        className="flex-1 w-full h-[600px] glass rounded-[3rem] overflow-hidden border-white/5 relative bg-black shadow-2xl"
      >
        {/* Plane image placeholder */}
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1540339832862-4745301f54c4?q=80&w=1974&auto=format&fit=crop')] bg-cover bg-center grayscale brightness-50 contrast-125 transition-transform duration-[10s] hover:scale-110" />
        <div className="absolute inset-0 bg-linear-to-t from-black via-transparent to-transparent opacity-80" />

        <div className="absolute bottom-12 left-12 p-8 glass border-white/10 max-w-xs space-y-2">
          <h3 className="text-xl font-display font-bold text-white">
            FareOrbit Elite
          </h3>
          <p className="text-xs text-white/50">
            Redefining high-altitude intelligence for the modern world.
          </p>
        </div>
      </motion.div>
    </section>
  );
}
