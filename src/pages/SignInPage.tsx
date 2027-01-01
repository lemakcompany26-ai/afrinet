import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Mail, LockKeyhole } from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { readableAuthError } from "../lib/authErrors";
import { validateEmail, validatePassword } from "../lib/validators";

export default function SignInPage() {
  const { signIn, signInWithGoogle } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");

    const issue = validateEmail(email) || validatePassword(password);
    if (issue) return setError(issue);

    setBusy(true);
    try {
      await signIn(email, password);
      navigate("/account", { replace: true });
    } catch (err) {
      setError(readableAuthError(err instanceof Error ? err.message : ""));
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
      setError(readableAuthError(err instanceof Error ? err.message : ""));
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <Link to="/" className="auth-back"><ArrowLeft size={17} /> AFRINET home</Link>
        <div className="auth-brand-mark">A</div>
        <span className="section-kicker">WELCOME BACK</span>
        <h1>Sign in to AFRINET</h1>
        <p className="auth-description">Continue to your AFRINET account.</p>

        <form className="auth-form" onSubmit={submit}>
          <label htmlFor="signin-email">Email address</label>
          <div className="auth-input-wrap">
            <Mail size={17} />
            <input id="signin-email" type="email" autoComplete="email"
              value={email} onChange={e => setEmail(e.target.value)}
              placeholder="you@example.com" required />
          </div>

          <label htmlFor="signin-password">Password</label>
          <div className="auth-input-wrap">
            <LockKeyhole size={17} />
            <input id="signin-password" type="password" autoComplete="current-password"
              value={password} onChange={e => setPassword(e.target.value)}
              placeholder="Enter your password" required />
          </div>

          <div className="auth-inline-link">
            <Link to="/forgot-password">Forgot password?</Link>
          </div>

          {error && <p className="auth-error" role="alert">{error}</p>}

          <button className="auth-submit" disabled={busy}>
            {busy ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <div className="signup-divider" />
        <button type="button" className="google-auth-button" onClick={google} disabled={busy}>
          <span className="google-g" aria-hidden="true">G</span>
          Continue with Google
        </button>

        <p className="auth-switch">
          New to AFRINET? <Link to="/register">Create an account</Link>
        </p>
      </section>
    </main>
  );
}
