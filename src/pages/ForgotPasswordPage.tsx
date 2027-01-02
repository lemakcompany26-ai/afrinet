import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Mail } from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { readableAuthError } from "../lib/authErrors";
import { validateEmail } from "../lib/validators";

export default function ForgotPasswordPage() {
  const { requestPasswordReset } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");

    const issue = validateEmail(email);
    if (issue) {
      setError(issue);
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    setBusy(true);

    try {
      await requestPasswordReset(normalizedEmail);

      navigate(
        `/reset-password?email=${encodeURIComponent(normalizedEmail)}`,
        {
          replace: true,
          state: { email: normalizedEmail },
        }
      );
    } catch (err) {
      setError(
        readableAuthError(err instanceof Error ? err.message : "")
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <Link to="/login" className="auth-back">
          <ArrowLeft size={17} /> Back to sign in
        </Link>

        <div className="auth-brand-mark">A</div>
        <span className="section-kicker">ACCOUNT RECOVERY</span>
        <h1>Forgot password?</h1>

        <p className="auth-description">
          Enter your registered email address. We will send a six-digit
          recovery code.
        </p>

        <form className="auth-form" onSubmit={submit}>
          <label htmlFor="recovery-email">Email address</label>

          <div className="auth-input-wrap">
            <Mail size={17} />
            <input
              id="recovery-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>

          {error && <p className="auth-error" role="alert">{error}</p>}

          <button className="auth-submit" disabled={busy}>
            {busy ? "Sending code..." : "Send recovery code"}
          </button>
        </form>
      </section>
    </main>
  );
}
