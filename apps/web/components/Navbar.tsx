"use client";

import Link from "next/link";
import {
  MoveRight,
  Sun,
  Moon,
  LogOut,
  LayoutDashboard,
  Calendar,
  Bell,
} from "lucide-react";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { User } from "@supabase/supabase-js";

export default function Navbar() {
  const [theme, setTheme] = useState("dark");
  const [user, setUser] = useState<User | null>(null);
  const supabase = createClient();
  const router = useRouter();

  useEffect(() => {
    // Theme setup
    const isDark = document.documentElement.classList.contains("dark");
    if ((isDark && theme !== "dark") || (!isDark && theme === "dark")) {
      setTheme(isDark ? "dark" : "light");
    }

    // Auth setup
    const checkUser = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      setUser(session?.user || null);
    };
    checkUser();

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setUser(session?.user || null);
      },
    );

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, [theme, supabase]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/");
  };

  const toggleTheme = () => {
    if (theme === "dark") {
      document.documentElement.classList.remove("dark");
      setTheme("light");
      localStorage.setItem("theme", "light");
    } else {
      document.documentElement.classList.add("dark");
      setTheme("dark");
      localStorage.setItem("theme", "dark");
    }
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4 bg-background/80 backdrop-blur-md border-b border-border">
      <div className="flex items-center gap-8">
        <Link
          href="/"
          className="text-xl font-display font-bold text-primary flex items-center gap-2 tracking-tighter"
        >
          <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
            <div className="w-4 h-4 rounded-sm bg-primary border-2 border-background" />
          </div>
          FareOrbit
        </Link>

        <div className="hidden md:flex items-center gap-6 text-sm font-medium text-foreground/70">
          {user ? (
            <>
              <Link
                href="/dashboard"
                className="flex items-center gap-2 hover:text-primary transition-colors"
              >
                <LayoutDashboard size={16} />
                Dashboard
              </Link>
              <Link
                href="/bookings"
                className="flex items-center gap-2 hover:text-primary transition-colors"
              >
                <Calendar size={16} />
                Bookings
              </Link>
              <Link
                href="/reminders"
                className="flex items-center gap-2 hover:text-primary transition-colors"
              >
                <Bell size={16} />
                Reminders
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/#features"
                className="hover:text-primary transition-colors"
              >
                Features
              </Link>
              <Link
                href="/#how-it-works"
                className="hover:text-primary transition-colors"
              >
                How it works
              </Link>
              <Link
                href="/#pricing"
                className="hover:text-primary transition-colors"
              >
                Pricing
              </Link>
            </>
          )}
        </div>
      </div>

      <div className="flex items-center gap-4">
        {/* Theme Toggle integrated in menu */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-full hover:bg-foreground/5 transition-colors text-foreground/70 active:scale-95"
          aria-label="Toggle theme"
        >
          {theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        {user ? (
          <button
            onClick={handleSignOut}
            className="flex items-center gap-2 px-6 py-2 bg-white/5 border border-white/10 hover:bg-white/10 rounded-full text-sm font-bold text-foreground/80 hover:text-foreground transition-all active:scale-95"
          >
            <LogOut size={16} />
            Sign Out
          </button>
        ) : (
          <>
            <Link href="/auth">
              <button className="text-sm font-medium text-foreground/70 hover:text-primary transition-all px-4 py-2 rounded-full border border-transparent hover:border-primary/20">
                Authenticate
              </button>
            </Link>
            <Link href="/auth">
              <button className="flex items-center gap-2 px-6 py-2 bg-primary text-background rounded-full text-sm font-bold hover:shadow-lg hover:shadow-primary/20 transition-all active:scale-95">
                Register
                <MoveRight size={16} />
              </button>
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
