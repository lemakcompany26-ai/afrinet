
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { supabase } from "../lib/supabase";
import { getUserProfile, saveUserProfile } from "../lib/profile";
import type { AccountRole } from "../types/auth";

function getSavedRole(
  value: unknown,
  accountType: unknown
): AccountRole {
  if (
    value === "customer" ||
    value === "professional" ||
    value === "seller" ||
    value === "both"
  ) {
    return value;
  }

  if (accountType === "professional") return "professional";
  if (accountType === "business") return "seller";
  if (accountType === "both") return "both";

  return "customer";
}

function accountTypeForRole(role: AccountRole) {
  if (role === "professional") return "professional" as const;
  if (role === "seller") return "business" as const;
  if (role === "both") return "both" as const;
  return "customer" as const;
}

export default function AuthCallbackPage() {
  const navigate = useNavigate();
  const [message, setMessage] = useState(
    "Verifying your AFRINET account..."
  );
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function completeAuthentication() {
      try {
        if (!supabase) {
          throw new Error("AFRINET authentication is not configured.");
        }

        const url = new URL(window.location.href);
        const code = url.searchParams.get("code");

        // Supabase PKCE email links return a code.
        if (code) {
          const { error: exchangeError } =
            await supabase.auth.exchangeCodeForSession(code);

          if (exchangeError) throw exchangeError;
        }

        // Also supports links where Supabase has already restored
        // the session from the URL hash.
        const {
          data: { session },
          error: sessionError,
        } = await supabase.auth.getSession();

        if (sessionError) throw sessionError;

        if (!session?.user) {
          throw new Error(
            "Your verification link could not establish a session. Please sign in and try again."
          );
        }

        const authUser = session.user;
        const metadata = authUser.user_metadata ?? {};

        const existingProfile = await getUserProfile(authUser.id);

        const role = getSavedRole(
          existingProfile?.account_role ?? metadata.account_role,
          existingProfile?.account_type ?? metadata.account_type
        );

        // Ensure the role selected during registration is retained
        // in the profile used by AFRINET's dashboard.
        await saveUserProfile(authUser.id, {
          account_role: role,
          account_type: accountTypeForRole(role),
          full_name:
            existingProfile?.full_name ??
            (typeof metadata.full_name === "string"
              ? metadata.full_name
              : null),
          username:
            existingProfile?.username ??
            (typeof metadata.username === "string"
              ? metadata.username
              : null),
        });

        if (!active) return;

        setMessage("Your email has been verified. Opening your dashboard...");
        navigate("/account", { replace: true });
      } catch (err) {
        console.error("AFRINET email callback failed:", err);

        if (!active) return;

        setError(
          err instanceof Error
            ? err.message
            : "We could not verify your email. Please sign in again."
        );
      }
    }

    void completeAuthentication();

    return () => {
      active = false;
    };
  }, [navigate]);

  if (error) {
    return (
      <main className="auth-page">
        <section className="auth-card">
          <div className="auth-brand-mark">A</div>
          <span className="section-kicker">EMAIL VERIFICATION</span>
          <h1>Verification unsuccessful</h1>
          <p className="auth-description" role="alert">
            {error}
          </p>
          <Link to="/login" className="auth-submit">
            Continue to sign in
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="auth-loading">
      <div className="auth-spinner" />
      <p>{message}</p>
    </main>
  );
}
