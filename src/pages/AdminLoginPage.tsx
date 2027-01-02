
import { useRef, useState, type ClipboardEvent, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  KeyRound,
  LockKeyhole,
  Mail,
  ShieldCheck,
  ShieldCheckIcon,
} from "lucide-react";

import {
  ADMIN_EMAIL,
  adminSupabase,
  setAdminMfaVerified,
} from "../lib/adminSupabase";

import "./AdminLoginPage.css";

type LoginStep = "password" | "otp";

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const inputs = useRef<Array<HTMLInputElement | null>>([]);

  const [step, setStep] = useState<LoginStep>("password");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function verifyAdminRole(userId: string) {
    if (!adminSupabase) {
      throw new Error("Admin authentication is not configured.");
    }

    const { data, error: roleError } = await adminSupabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userId)
      .eq("role", "admin")
      .maybeSingle();

    if (roleError) throw roleError;

    if (!data) {
      throw new Error("This account does not have AFRINET administrator access.");
    }
  }

  async function submitPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!adminSupabase) {
      setError("AFRINET authentication is not configured.");
      return;
    }

    if (!password) {
      setError("Enter your administrator password.");
      return;
    }

    setBusy(true);

    try {
      // The administrator has a dedicated Supabase storage key.
      const { data, error: signInError } =
        await adminSupabase.auth.signInWithPassword({
          email: ADMIN_EMAIL,
          password,
        });

      if (signInError) throw signInError;

      const user = data.user;

      if (!user || user.email?.toLowerCase() !== ADMIN_EMAIL) {
        await adminSupabase.auth.signOut();
        throw new Error("This is not the configured AFRINET admin account.");
      }

      await verifyAdminRole(user.id);

      // Password alone must never open the admin dashboard.
      const { error: otpError } = await adminSupabase.auth.signInWithOtp({
        email: ADMIN_EMAIL,
        options: {
          shouldCreateUser: false,
        },
      });

      if (otpError) throw otpError;

      setOtp("");
      setStep("otp");
      setMessage(`A six-digit verification code has been sent to ${ADMIN_EMAIL}.`);
    } catch (err) {
      if (adminSupabase) {
        await adminSupabase.auth.signOut().catch(() => undefined);
      }

      setError(
        err instanceof Error
          ? err.message
          : "Administrator sign-in failed. Check your password and try again."
      );
    } finally {
      setBusy(false);
    }
  }

  async function submitOtp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!adminSupabase) {
      setError("AFRINET authentication is not configured.");
      return;
    }

    if (!/^\d{6}$/.test(otp)) {
      setError("Enter all six digits from your email.");
      return;
    }

    setBusy(true);

    try {
      const { data, error: verifyError } =
        await adminSupabase.auth.verifyOtp({
          email: ADMIN_EMAIL,
          token: otp,
          type: "email",
        });

      if (verifyError) throw verifyError;

      const user = data.user;

      if (!user || user.email?.toLowerCase() !== ADMIN_EMAIL) {
        await adminSupabase.auth.signOut();
        throw new Error("The verification did not match the configured admin account.");
      }

      await verifyAdminRole(user.id);

      // Only mark the session verified after Supabase accepts the OTP.
      setAdminMfaVerified(user.id);
      navigate("/admin", { replace: true });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "The verification code is invalid or has expired."
      );
    } finally {
      setBusy(false);
    }
  }

  async function resendOtp() {
    if (!adminSupabase) return;

    setBusy(true);
    setError("");
    setMessage("");

    try {
      const { error: resendError } =
        await adminSupabase.auth.signInWithOtp({
          email: ADMIN_EMAIL,
          options: {
            shouldCreateUser: false,
          },
        });

      if (resendError) throw resendError;

      setOtp("");
      setMessage("A new verification code has been requested. Check your inbox.");
      inputs.current[0]?.focus();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not resend the verification code."
      );
    } finally {
      setBusy(false);
    }
  }

  function updateDigit(index: number, value: string) {
    const digit = value.replace(/\D/g, "").slice(-1);

    const next = otp.split("");
    next[index] = digit;

    const updated = next.join("").slice(0, 6);
    setOtp(updated);

    if (digit && index < 5) {
      inputs.current[index + 1]?.focus();
    }
  }

  function handlePaste(event: ClipboardEvent<HTMLDivElement>) {
    const pasted = event.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);

    if (!pasted) return;

    event.preventDefault();
    setOtp(pasted);
    inputs.current[Math.min(pasted.length, 5)]?.focus();
  }

  function handleOtpKeyDown(
    index: number,
    event: React.KeyboardEvent<HTMLInputElement>
  ) {
    if (event.key === "Backspace" && !otp[index] && index > 0) {
      inputs.current[index - 1]?.focus();
    }

    if (event.key === "ArrowLeft" && index > 0) {
      inputs.current[index - 1]?.focus();
    }

    if (event.key === "ArrowRight" && index < 5) {
      inputs.current[index + 1]?.focus();
    }
  }

  async function backToPassword() {
    if (adminSupabase) {
      await adminSupabase.auth.signOut().catch(() => undefined);
    }

    setOtp("");
    setPassword("");
    setStep("password");
    setError("");
    setMessage("");
  }

  return (
    <main className="afr-admin-login">
      <div className="afr-admin-login-glow afr-admin-login-glow-one" />
      <div className="afr-admin-login-glow afr-admin-login-glow-two" />

      <section className="afr-admin-login-card">
        <div className="afr-admin-login-brand">
          <span className="afr-admin-login-logo">A</span>
          <div>
            <strong>AFRINET</strong>
            <small>ADMINISTRATOR PORTAL</small>
          </div>
        </div>

        <div className="afr-admin-login-shield">
          {step === "password" ? (
            <LockKeyhole size={25} />
          ) : (
            <ShieldCheck size={25} />
          )}
        </div>

        <div className="afr-admin-login-heading">
          <span className="afr-admin-login-eyebrow">
            SECURE ADMIN ACCESS
          </span>
          <h1>
            {step === "password"
              ? "Administrator login"
              : "Verify your identity"}
          </h1>
          <p>
            {step === "password"
              ? "Sign in with the configured AFRINET administrator account."
              : "Enter the six-digit code sent to your administrator email."}
          </p>
        </div>

        <div className="afr-admin-login-account">
          <span className="afr-admin-login-account-icon">
            <Mail size={17} />
          </span>
          <div>
            <small>ADMIN ACCOUNT</small>
            <strong>{ADMIN_EMAIL}</strong>
          </div>
          <ShieldCheckIcon size={18} />
        </div>

        {error && (
          <div className="afr-admin-login-alert error">
            {error}
          </div>
        )}

        {message && (
          <div className="afr-admin-login-alert success">
            {message}
          </div>
        )}

        {step === "password" ? (
          <form onSubmit={submitPassword}>
            <label className="afr-admin-login-label" htmlFor="admin-password">
              Administrator password
            </label>

            <div className="afr-admin-password-wrap">
              <KeyRound size={17} />
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter administrator password"
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>

            <button
              className="afr-admin-login-submit"
              type="submit"
              disabled={busy}
            >
              {busy ? "Checking credentials…" : "Continue securely"}
              {!busy && <ArrowRight size={17} />}
            </button>
          </form>
        ) : (
          <form onSubmit={submitOtp}>
            <label className="afr-admin-login-label">
              Six-digit verification code
            </label>

            <div className="afr-admin-otp-grid" onPaste={handlePaste}>
              {Array.from({ length: 6 }, (_, index) => (
                <input
                  key={index}
                  ref={(element) => {
                    inputs.current[index] = element;
                  }}
                  type="text"
                  inputMode="numeric"
                  autoComplete={index === 0 ? "one-time-code" : "off"}
                  maxLength={1}
                  value={otp[index] ?? ""}
                  onChange={(event) => updateDigit(index, event.target.value)}
                  onKeyDown={(event) => handleOtpKeyDown(index, event)}
                  aria-label={`Verification digit ${index + 1}`}
                />
              ))}
            </div>

            <button
              className="afr-admin-login-submit"
              type="submit"
              disabled={busy || otp.length !== 6}
            >
              {busy ? "Verifying code…" : "Verify & open dashboard"}
              {!busy && <ShieldCheck size={17} />}
            </button>

            <div className="afr-admin-otp-links">
              <button type="button" onClick={resendOtp} disabled={busy}>
                Resend code
              </button>
              <button type="button" onClick={backToPassword} disabled={busy}>
                <ArrowLeft size={14} /> Back
              </button>
            </div>
          </form>
        )}

        <div className="afr-admin-login-security">
          <ShieldCheck size={15} />
          <span>Separate administrator session · Customer login remains active</span>
        </div>
      </section>

      <footer className="afr-admin-login-footer">
        AFRINET · Protected administrator access
      </footer>
    </main>
  );
}
