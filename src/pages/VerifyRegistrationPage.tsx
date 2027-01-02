import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, MailCheck } from "lucide-react";

import { useAuth } from "../context/AuthContext";
import OtpInput from "../components/OtpInput";
import { readableAuthError } from "../lib/authErrors";
import { isValidOtp } from "../lib/verification";

export default function VerifyRegistrationPage() {
  const { verifyRegistration, resendRegistrationCode } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const email =
    (location.state as { email?: string } | null)?.email ?? "";

  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function verify(event: FormEvent) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!email) {
      setError("Registration email is missing. Please register again.");
      return;
    }

    if (!isValidOtp(code)) {
      setError("Enter all six digits.");
      return;
    }

    setBusy(true);

    try {
      await verifyRegistration(email, code);
      navigate("/complete-profile", { replace: true });
    } catch (err) {
      setError(
        readableAuthError(err instanceof Error ? err.message : "")
      );
    } finally {
      setBusy(false);
    }
  }

  async function resend() {
    setError("");
    setMessage("");

    if (!email) {
      setError("Registration email is missing.");
      return;
    }

    setBusy(true);

    try {
      await resendRegistrationCode(email);
      setCode("");
      setMessage("A new six-digit code has been requested. Check your inbox.");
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
      <section className="auth-card afrinet-verification-card">
        <Link to="/register" className="auth-back">
          <ArrowLeft size={17} /> Back to registration
        </Link>

        <div className="auth-brand-mark">A</div>

        <span className="afrinet-verification-icon">
          <MailCheck size={27} />
        </span>

        <span className="section-kicker">EMAIL VERIFICATION</span>
        <h1>Verify your email</h1>

        <p className="auth-description">
          Enter the six-digit code sent to{" "}
          <strong>{email || "your email address"}</strong>.
        </p>

        <form className="auth-form" onSubmit={verify}>
          <OtpInput
            value={code}
            onChange={setCode}
            disabled={busy}
          />

          {error && <p className="auth-error" role="alert">{error}</p>}
          {message && <p className="auth-success" role="status">{message}</p>}

          <button
            className="auth-submit"
            disabled={busy || code.length !== 6}
          >
            {busy ? "Verifying..." : "Verify and continue"}
          </button>
        </form>

        <button
          type="button"
          className="auth-text-button"
          onClick={resend}
          disabled={busy}
        >
          Resend verification code
        </button>
      </section>
    </main>
  );
}
