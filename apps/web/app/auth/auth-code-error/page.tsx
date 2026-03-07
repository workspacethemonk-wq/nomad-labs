"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function AuthCodeErrorPage() {
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    // If we land here, check if there's actually a hash fragment with an access token
    // (In case of standard implicit flow failures)
    // Supabase createBrowserClient automatically establishes the session if the hash is present!
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        // Force router push to dashboard if we miraculously got the session
        router.push("/dashboard");
      }
    });
  }, [router, supabase]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-background">
      <div className="glass p-8 rounded-2xl border border-white/10 max-w-md w-full text-center">
        <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
          <div className="w-8 h-8 rounded-full border-4 border-red-500 flex items-center justify-center font-bold text-red-500">
            !
          </div>
        </div>
        <h1 className="text-2xl font-bold font-display mb-2">
          Authentication Error
        </h1>
        <p className="text-foreground/60 mb-8 text-sm">
          We could not successfully verify your authentication. Please try
          logging in again.
        </p>
        <button
          onClick={() => router.push("/auth")}
          className="px-6 py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-sm font-bold transition-colors w-full"
        >
          Return to Login
        </button>
      </div>
    </div>
  );
}
