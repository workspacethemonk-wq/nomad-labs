"use client";

import { motion, AnimatePresence } from "framer-motion";
import { MoveRight, Mail, Lock, ShieldCheck, ChevronLeft } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { supabase } from "@/lib/supabase/client";

export default function AuthPage() {
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [loading, setLoading] = useState(false);

  const handleSocialAuth = async (provider: "google") => {
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (error) throw error;
    } catch (error) {
      console.error("Error during social auth:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAuth = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    try {
      if (authMode === "login") {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        if (data.session) {
          await fetch(
            `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8001"}/auth/sync`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                id: data.session.user.id,
                email: data.session.user.email,
                fullName: data.session.user.user_metadata.full_name,
                avatarUrl: data.session.user.user_metadata.avatar_url,
              }),
            },
          );
        }
      } else {
        const { data, error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        if (data.session) {
          await fetch(
            `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8001"}/auth/sync`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                id: data.session.user.id,
                email: data.session.user.email,
              }),
            },
          );
        }
      }
    } catch (error) {
      console.error("Auth error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background Decorative Blur */}
      <div className="absolute top-1/4 -left-32 w-96 h-96 bg-primary/10 rounded-full blur-[100px]" />
      <div className="absolute -bottom-32 -right-32 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[120px]" />

      {/* Go Back Button */}
      <Link
        href="/"
        className="absolute top-8 left-8 flex items-center gap-2 text-foreground/40 hover:text-primary transition-colors font-bold text-xs uppercase tracking-widest group"
      >
        <div className="w-8 h-8 rounded-full border border-white/5 flex items-center justify-center group-hover:border-primary/20 transition-all">
          <ChevronLeft size={16} />
        </div>
        Back to Fleet
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md relative z-10"
      >
        <Link
          href="/"
          className="flex items-center gap-2 justify-center mb-12 group"
        >
          <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center group-hover:scale-110 transition-transform">
            <div className="w-5 h-5 rounded-sm bg-primary border-2 border-background" />
          </div>
          <span className="text-2xl font-display font-bold text-primary tracking-tighter">
            FareOrbit
          </span>
        </Link>

        {/* Tab Switcher */}
        <div className="flex p-1 bg-white/5 rounded-full border border-white/10 mb-8 max-w-[240px] mx-auto overflow-hidden relative">
          <motion.div
            layout
            className="absolute inset-y-1 bg-primary rounded-full shadow-lg shadow-primary/20"
            initial={false}
            animate={{
              x: authMode === "login" ? 0 : "100%",
              width: "50%",
            }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          />
          <button
            onClick={() => setAuthMode("login")}
            className={`relative z-10 flex-1 px-4 py-2 text-[10px] uppercase font-bold tracking-widest transition-colors ${
              authMode === "login"
                ? "text-background"
                : "text-foreground/40 hover:text-foreground/60"
            }`}
          >
            Sign In
          </button>
          <button
            onClick={() => setAuthMode("register")}
            className={`relative z-10 flex-1 px-4 py-2 text-[10px] uppercase font-bold tracking-widest transition-colors ${
              authMode === "register"
                ? "text-background"
                : "text-foreground/40 hover:text-foreground/60"
            }`}
          >
            Register
          </button>
        </div>

        <div className="glass p-8 border-white/5 shadow-2xl relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={authMode}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="space-y-8"
            >
              <div className="text-center space-y-2">
                <h1 className="text-3xl font-display font-bold">
                  {authMode === "login" ? "Secure Access" : "Join the Fleet"}
                </h1>
                <p className="text-foreground/40 text-sm">
                  {authMode === "login"
                    ? "Authenticate to continue to your dashboard"
                    : "Create your intelligence command center"}
                </p>
              </div>

              {/* Social Login Section */}
              <div className="grid grid-cols-1 gap-4">
                <button
                  onClick={() => handleSocialAuth("google")}
                  disabled={loading}
                  className="flex items-center justify-center gap-3 w-full py-4 px-6 bg-white/5 border border-white/5 rounded-xl text-sm font-bold text-foreground/80 hover:bg-white/10 transition-all hover:border-primary/20 group disabled:opacity-50"
                >
                  <svg
                    className="w-5 h-5 group-hover:scale-110 transition-transform"
                    viewBox="0 0 24 24"
                  >
                    <path
                      fill="currentColor"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="currentColor"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="currentColor"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    />
                    <path
                      fill="currentColor"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    />
                  </svg>
                  Continue with Google
                </button>
              </div>

              <div className="flex items-center gap-4 py-2">
                <div className="h-px flex-1 bg-white/5" />
                <span className="text-[10px] uppercase font-bold tracking-widest text-foreground/20 whitespace-nowrap">
                  or use intelligence keys
                </span>
                <div className="h-px flex-1 bg-white/5" />
              </div>

              <form onSubmit={handleAuth} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest text-foreground/40 font-bold">
                    Email Address
                  </label>
                  <div className="flex items-center gap-3 p-4 bg-background/50 rounded-xl border border-white/5 focus-within:border-primary/50 transition-colors">
                    <Mail size={18} className="text-primary/50" />
                    <input
                      name="email"
                      type="email"
                      required
                      placeholder="name@company.com"
                      className="bg-transparent border-none outline-none text-sm w-full font-medium"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest text-foreground/40 font-bold">
                    Password
                  </label>
                  <div className="flex items-center gap-3 p-4 bg-background/50 rounded-xl border border-white/5 focus-within:border-primary/50 transition-colors">
                    <Lock size={18} className="text-primary/50" />
                    <input
                      name="password"
                      type="password"
                      required
                      placeholder="••••••••"
                      className="bg-transparent border-none outline-none text-sm w-full font-medium"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-4 bg-primary text-background rounded-xl font-bold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity active:scale-[0.98] disabled:opacity-50"
                >
                  {loading
                    ? "Processing..."
                    : authMode === "login"
                      ? "Authenticate"
                      : "Initialize Access"}
                  <MoveRight size={18} />
                </button>
              </form>
            </motion.div>
          </AnimatePresence>

          <div className="flex items-center gap-4 py-8">
            <div className="h-px flex-1 bg-white/5" />
            <span className="text-[10px] uppercase font-bold tracking-widest text-foreground/20">
              Encryption Armed
            </span>
            <div className="h-px flex-1 bg-white/5" />
          </div>

          <div className="flex justify-center">
            <div className="flex items-center gap-2 px-4 py-2 bg-primary/5 rounded-full border border-primary/10">
              <ShieldCheck size={14} className="text-primary" />
              <span className="text-[10px] uppercase font-bold tracking-widest text-primary/70">
                256-bit AES Secured
              </span>
            </div>
          </div>
        </div>

        <p className="mt-8 text-center text-xs text-foreground/30">
          {authMode === "login" ? (
            <>
              Don't have an account?{" "}
              <button
                onClick={() => setAuthMode("register")}
                className="text-primary hover:underline font-bold"
              >
                Register here
              </button>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <button
                onClick={() => setAuthMode("login")}
                className="text-primary hover:underline font-bold"
              >
                Sign In
              </button>
            </>
          )}
        </p>
      </motion.div>
    </div>
  );
}
