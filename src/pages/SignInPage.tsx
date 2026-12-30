
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { readableAuthError } from "../lib/authErrors";
import {
  validateEmail,
  validatePassword,
} from "../lib/validators";

export default function SignInPage() {
  const { signIn } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const emailError = validateEmail(email);
    const passwordError = validatePassword(password);

    if (emailError || passwordError) {
      setError(
        emailError || passwordError || "Check your details."
      );
      return;
    }

    setBusy(true);

    try {
      await signIn(email, password);

      // AccountPage selects the correct dashboard using the
      // authenticated user's saved account_role.
      navigate("/account", { replace: true });
    } catch (err) {
      setError(
        readableAuthError(
          err instanceof Error ? err.message : ""
        )
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <Link to="/" className="auth-back">
          <ArrowLeft size={17} />
          AFRINET home
        </Link>

        <div className="auth-brand-mark">A</div>

        <span className="section-kicker">WELCOME BACK</span>

        <h1>Sign in to AFRINET</h1>

        <p className="auth-description">
          Continue discovering opportunities, services and businesses.
        </p>

        <form onSubmit={handleSubmit} className="auth-form">
          <label htmlFor="signin-email">Email address</label>

          <div className="auth-input-wrap">
            <Mail size={17} />

            <input
              id="signin-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>

          <label htmlFor="signin-password">Password</label>

          <div className="auth-input-wrap">
            <LockKeyhole size={17} />

            <input
              id="signin-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter your password"
              required
            />

            <button
              type="button"
              className="password-toggle"
              onClick={() =>
                setShowPassword((current) => !current)
              }
              aria-label={
                showPassword ? "Hide password" : "Show password"
              }
            >
              {showPassword ? (
                <EyeOff size={17} />
              ) : (
                <Eye size={17} />
              )}
            </button>
          </div>

          {error && (
            <p className="auth-error" role="alert">
              {error}
            </p>
          )}

          <button
            className="auth-submit"
            type="submit"
            disabled={busy}
          >
            {busy ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p className="auth-switch">
          New to AFRINET?{" "}
          <Link to="/register">Create an account</Link>
        </p>
      </section>
    </main>
  );
}
