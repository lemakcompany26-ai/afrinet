import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, LockKeyhole } from "lucide-react";

import { useAuth } from "../context/AuthContext";
import OtpInput from "../components/OtpInput";
import { readableAuthError } from "../lib/authErrors";
import { isValidOtp } from "../lib/verification";
import { validatePassword } from "../lib/validators";

export default function ResetPasswordPage() {
  const { verifyPasswordReset, updatePassword } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const queryEmail = new URLSearchParams(location.search).get("email") ?? "";
  const stateEmail =
    (location.state as { email?: string } | null)?.email ?? "";

  const email = stateEmail || queryEmail;

  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [verified, setVerified] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function verify(event: FormEvent) {
    event.preventDefault();
    setError("");

    if (!email) {
      setError("Recovery email is missing. Request a new code.");
      return;
    }

    if (!isValidOtp(code)) {
      setError("Enter all six digits.");
      return;
    }

    setBusy(true);

    try {
      await verifyPasswordReset(email, code);
      setVerified(true);
    } catch (err) {
      setError(
        readableAuthError(err instanceof Error ? err.message : "")
      );
    } finally {
      setBusy(false);
    }
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    setError("");

    const issue = validatePassword(password);
    if (issue) {
      setError(issue);
      return;
    }

    if (password !== confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }

    setBusy(true);

    try {
      await updatePassword(password);
      navigate("/login", {
        replace: true,
        state: {
          message: "Password updated. Sign in with your new password.",
        },
      });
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
        <span className="section-kicker">PASSWORD RECOVERY</span>

        <h1>
          {verified ? "Create a new password" : "Verify recovery code"}
        </h1>

        <p className="auth-description">
          {verified
            ? "Choose a new password for your AFRINET account."
            : `Enter the six-digit recovery code sent to ${email || "your email"}.`}
        </p>

        {!verified ? (
          <form className="auth-form" onSubmit={verify}>
            <OtpInput
              value={code}
              onChange={setCode}
              disabled={busy}
            />

            {error && <p className="auth-error" role="alert">{error}</p>}

            <button
              className="auth-submit"
              disabled={busy || code.length !== 6}
            >
              {busy ? "Verifying..." : "Verify recovery code"}
            </button>
          </form>
        ) : (
          <form className="auth-form" onSubmit={save}>
            <label htmlFor="new-password">New password</label>

            <div className="auth-input-wrap">
              <LockKeyhole size={17} />
              <input
                id="new-password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="new-password"
                required
              />
            </div>

            <label htmlFor="confirm-new-password">
              Confirm new password
            </label>

            <div className="auth-input-wrap">
              <LockKeyhole size={17} />
              <input
                id="confirm-new-password"
                type="password"
                value={confirmPassword}
                onChange={(event) =>
                  setConfirmPassword(event.target.value)
                }
                autoComplete="new-password"
                required
              />
            </div>

            {error && <p className="auth-error" role="alert">{error}</p>}

            <button className="auth-submit" disabled={busy}>
              {busy ? "Updating password..." : "Save new password"}
            </button>
          </form>
        )}
      </section>
    </main>
  );
}
