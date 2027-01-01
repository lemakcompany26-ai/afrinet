import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { supabase } from "../lib/supabase";
import { getUserProfile, saveUserProfile } from "../lib/profile";
import {
  getAccountRole,
  getProfileCompletionRoute,
} from "../lib/authRouting";

function accountTypeForRole(
  role: "customer" | "professional" | "seller" | "both"
) {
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

        if (code) {
          const { error: exchangeError } =
            await supabase.auth.exchangeCodeForSession(code);

          if (exchangeError) throw exchangeError;
        }

        const {
          data: { session },
          error: sessionError,
        } = await supabase.auth.getSession();

        if (sessionError) throw sessionError;

        if (!session?.user) {
          throw new Error(
            "Your sign-in could not be completed. Please try signing in again."
          );
        }

        const user = session.user;
        const metadata = user.user_metadata ?? {};

        const existingProfile = await getUserProfile(user.id);

        const role = getAccountRole(
          existingProfile?.account_role ?? metadata.account_role,
          existingProfile?.account_type ?? metadata.account_type
        );

        // Create or update the profile without marking onboarding complete.
        // Only the actual complete-profile flow should set that flag.
        const savedProfile = await saveUserProfile(user.id, {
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
          phone:
            existingProfile?.phone ??
            (typeof metadata.phone === "string"
              ? metadata.phone
              : null),
        });

        if (!active) return;

        const destination = getProfileCompletionRoute(
          savedProfile,
          user
        );

        if (destination === "/complete-profile") {
          setMessage("Let's finish setting up your AFRINET profile...");
        } else {
          setMessage("Welcome back. Opening your dashboard...");
        }

        navigate(destination, { replace: true });
      } catch (err) {
        console.error("AFRINET authentication callback failed:", err);

        if (!active) return;

        setError(
          err instanceof Error
            ? err.message
            : "We could not complete your sign-in. Please try again."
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
          <span className="section-kicker">ACCOUNT SIGN-IN</span>
          <h1>Sign-in unsuccessful</h1>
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
