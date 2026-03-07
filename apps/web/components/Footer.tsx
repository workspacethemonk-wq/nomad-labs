"use client";

import Link from "next/link";
import { Twitter, Instagram, Linkedin, Globe } from "lucide-react";

export default function Footer() {
  const footerLinks = [
    {
      title: "Product",
      links: ["Features", "Pricing", "API Docs", "Updates"],
    },
    {
      title: "Company",
      links: ["About", "Network", "Press", "Contact"],
    },
    {
      title: "Legal",
      links: ["Privacy", "Terms", "Cookie Policy"],
    },
  ];

  return (
    <footer className="py-24 px-6 bg-background/50 border-t border-border">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row justify-between gap-16 mb-16">
        <div className="space-y-6 max-w-sm">
          <Link
            href="/"
            className="text-xl font-display font-bold text-primary flex items-center gap-2 tracking-tighter"
          >
            <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
              <div className="w-4 h-4 rounded-sm bg-primary border-2 border-background" />
            </div>
            FareOrbit
          </Link>
          <p className="text-sm text-foreground/40 leading-relaxed font-sans">
            The world's most advanced flight fare intelligence platform.
            Empowering travelers with data-driven insights.
          </p>
          <div className="flex gap-4">
            <div className="w-10 h-10 rounded-full glass flex items-center justify-center hover:bg-primary/20 transition-colors cursor-pointer">
              <Twitter size={18} />
            </div>
            <div className="w-10 h-10 rounded-full glass flex items-center justify-center hover:bg-primary/20 transition-colors cursor-pointer">
              <Instagram size={18} />
            </div>
            <div className="w-10 h-10 rounded-full glass flex items-center justify-center hover:bg-primary/20 transition-colors cursor-pointer">
              <Linkedin size={18} />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-12 lg:gap-24">
          {footerLinks.map((col, idx) => (
            <div key={idx} className="space-y-6">
              <h4 className="text-xs uppercase font-bold tracking-widest text-primary">
                {col.title}
              </h4>
              <div className="flex flex-col gap-4">
                {col.links.map((link, lidx) => (
                  <Link
                    key={lidx}
                    href="#"
                    className="text-sm text-foreground/40 hover:text-primary transition-colors"
                  >
                    {link}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6 pt-12 border-t border-white/5 opacity-50">
        <p className="text-[10px] uppercase font-bold tracking-[0.2em] text-foreground/40 text-center">
          © 2026 FareOrbit INTELLIGENCE. ALL RIGHTS RESERVED.
        </p>
        <div className="flex items-center gap-6 text-[10px] uppercase font-bold tracking-[0.2em] text-foreground/40">
          <span className="flex items-center gap-1">
            <Globe size={12} /> EN-US
          </span>
          <span className="hover:text-primary cursor-pointer">Sitemap</span>
        </div>
      </div>
    </footer>
  );
}
