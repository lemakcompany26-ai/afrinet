import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import GoogleSignInCard from "../components/GoogleSignInCard";
import {
  ArrowLeft,
  ArrowRight,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { readableAuthError } from "../lib/authErrors";
import { validateEmail, validatePassword } from "../lib/validators";

export default function SignInPage() {
  const { signIn, signInWithGoogle } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");

    const issue = validateEmail(email) || validatePassword(password);

    if (issue) {
      setError(issue);
      return;
    }

    setBusy(true);

    try {
      await signIn(email.trim().toLowerCase(), password);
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

  async function google() {
    setError("");
    setBusy(true);

    try {
      await signInWithGoogle();
    } catch (err) {
      setError(
        readableAuthError(
          err instanceof Error ? err.message : ""
        )
      );
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card signin-modern-card">
        <Link to="/" className="auth-back">
          <ArrowLeft size={17} />
          AFRINET home
        </Link>

        <div className="auth-brand-mark">A</div>

        <span className="section-kicker">WELCOME BACK</span>

        <h1>Sign in to AFRINET</h1>

        <p className="auth-description">
          Continue to your AFRINET account.
        </p>

        <form className="auth-form" onSubmit={submit}>
          <label htmlFor="signin-email">Email address</label>

          <div className="auth-input-wrap">
            <Mail size={18} />
            <input
              id="signin-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>

          <div className="signin-password-heading">
            <label htmlFor="signin-password">Password</label>
            <Link to="/forgot-password">Forgot password?</Link>
          </div>

          <div className="auth-input-wrap">
            <LockKeyhole size={18} />

            <input
              id="signin-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />

            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={
                showPassword ? "Hide password" : "Show password"
              }
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>

          {error && (
            <p className="auth-error" role="alert">
              {error}
            </p>
          )}

          <button
            className="auth-submit signin-submit"
            type="submit"
            disabled={busy}
          >
            {busy
              ? "Signing in..."
              : (
                <>
                  Sign in
                  <ArrowRight size={18} />
                </>
              )}
          </button>
        </form>

        <div className="auth-or-divider">
          <span />
          OR CONTINUE WITH
          <span />
        </div>

        <button
          type="button"
          className="google-auth-card"
          onClick={google}
          disabled={busy}
        >
          <span className="google-logo-box">
            <GoogleLogo />
          </span>

          <span className="google-auth-copy">
            <strong>Continue with Google</strong>
            <small>Securely use your Google account</small>
          </span>

          <ArrowRight size={19} />
        </button>

        <p className="auth-switch">
          New to AFRINET? <Link to="/register">Create an account</Link>
        </p>
      </section>
    </main>
  );
}

function GoogleLogo() {
  return (
    <svg viewBox="0 0 48 48" width="25" height="25" aria-hidden="true">
      <path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.6c3.9-3.6 6.1-8.8 6.1-15z"/>
      <path fill="#34A853" d="M24 44c5.6 0 10.3-1.9 13.7-5.1l-6.6-5.1c-1.8 1.2-4.1 2-7.1 2-5.4 0-10-3.6-11.6-8.5H5.6v5.3A20 20 0 0 0 24 44z"/>
      <path fill="#FBBC05" d="M12.4 27.3a12 12 0 0 1 0-7.6v-5.3H5.6a20 20 0 0 0 0 18.2z"/>
      <path fill="#EA4335" d="M24 11.2c3.1 0 5.9 1.1 8.1 3.3l6-6C34.3 4.9 29.6 3 24 3A20 20 0 0 0 5.6 14.4l6.8 5.3c1.6-4.9 6.2-8.5 11.6-8.5z"/>
    </svg>
  );
}
