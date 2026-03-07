import { NextResponse } from "next/server";
// The client you should use here depends on your setup - see "Refactoring to use Next.js Cookies"
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  // if "next" is in search params, use it as the redirection URL
  const next = searchParams.get("next") ?? "/dashboard";

  if (code) {
    const supabase = await createClient();
    const {
      data: { session },
      error,
    } = await supabase.auth.exchangeCodeForSession(code);
    if (!error && session) {
      // Sync user data to the backend
      try {
        await fetch(
          `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8001"}/auth/sync`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              id: session.user.id,
              email: session.user.email,
              fullName: session.user.user_metadata.full_name,
              avatarUrl: session.user.user_metadata.avatar_url,
            }),
          },
        );
      } catch (syncError) {
        console.error("Failed to sync user to backend:", syncError);
      }

      const forwardedHost = request.headers.get("x-forwarded-host"); // SRR leverage this
      const isLocalEnv = process.env.NODE_ENV === "development";
      if (isLocalEnv) {
        // we can be sure that there is no proxy involved in local env
        return NextResponse.redirect(`${origin}${next}`);
      } else if (forwardedHost) {
        return NextResponse.redirect(`https://${forwardedHost}${next}`);
      } else {
        return NextResponse.redirect(`${origin}${next}`);
      }
    }
  }

  // return the user to an error page with instructions
  return NextResponse.redirect(`${origin}/auth/auth-code-error`);
}
