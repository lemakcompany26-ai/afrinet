import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { hasCompletedOnboarding } from "../lib/onboarding";

export default function OnboardingGuard() {
  const { user, loading } = useAuth();
  const [checking, setChecking] = useState(true);
  const [completed, setCompleted] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;

    async function check() {
      if (!user) {
        setChecking(false);
        return;
      }

      try {
        const result = await hasCompletedOnboarding(user.id);
        if (active) setCompleted(result);
      } catch (error) {
        console.error("Onboarding status check failed:", error);
        if (active) setFailed(true);
      } finally {
        if (active) setChecking(false);
      }
    }

    setChecking(true);
    void check();

    return () => {
      active = false;
    };
  }, [user]);

  if (loading || checking) {
    return (
      <main className="auth-loading">
        <div className="auth-spinner" />
        <p>Checking your AFRINET account...</p>
      </main>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  if (failed) {
    return (
      <main className="auth-loading">
        <p>We couldn't verify your onboarding status. Check your connection and reload.</p>
      </main>
    );
  }

  if (!completed) return <Navigate to="/onboarding" replace />;

  return <Outlet />;
}
