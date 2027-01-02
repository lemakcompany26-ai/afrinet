import { useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import GoogleSignInCard from "../components/GoogleSignInCard";
import {
  ArrowLeft,
  ArrowRight,
  UserRound,
  AtSign,
  Mail,
  Phone,
  LockKeyhole,
  BriefcaseBusiness,
  Store,
  Layers3,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { readableAuthError } from "../lib/authErrors";
import {
  normalizeUsername,
  validateEmail,
  validateFullName,
  validatePassword,
  validateUsername,
} from "../lib/validators";

import type { AccountRole } from "../types/auth";
import type {
  JoinReason,
  PreRegistrationAnswers,
  UserRole,
} from "../types/onboarding";

const accountOptions = [
  {
    value: "customer" as AccountRole,
    title: "Customer",
    description: "Discover services and shop products.",
    Icon: UserRound,
    color: "violet",
  },
  {
    value: "professional" as AccountRole,
    title: "Professional",
    description: "Showcase skills and receive jobs.",
    Icon: BriefcaseBusiness,
    color: "blue",
  },
  {
    value: "seller" as AccountRole,
    title: "Seller",
    description: "Open a store and sell products.",
    Icon: Store,
    color: "orange",
  },
  {
    value: "both" as AccountRole,
    title: "Both",
    description: "Sell products and offer services.",
    Icon: Layers3,
    color: "green",
  },
];

function getHiddenRegistrationAnswers(
  role: AccountRole
): PreRegistrationAnswers {
  const joinReason: JoinReason =
    role === "professional"
      ? "offer_services"
      : role === "seller"
        ? "sell_products"
        : role === "both"
          ? "grow_business"
          : "find_professional";

  const userRole: UserRole =
    role === "professional"
      ? "professional"
      : role === "seller"
        ? "business_owner"
        : role === "both"
          ? "multiple_roles"
          : "customer";

  return {
    join_reason: joinReason,
    user_role: userRole,
  };
}

export default function SignUpPage() {
  const { signUp, signInWithGoogle } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const requestedRole = params.get("role");

  const initialRole: AccountRole =
    requestedRole === "professional" ||
    requestedRole === "seller" ||
    requestedRole === "both"
      ? requestedRole
      : "customer";

  const [accountRole, setAccountRole] =
    useState<AccountRole>(initialRole);

  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");

    const issue =
      validateFullName(fullName) ||
      validateUsername(username) ||
      validateEmail(email) ||
      validatePassword(password);

    if (issue) {
      setError(issue);
      return;
    }

    if (password !== confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }

    if (phone.replace(/\D/g, "").length < 10) {
      setError("Enter a valid phone number.");
      return;
    }

    setBusy(true);

    try {
      const normalizedPhone =
        `+234${phone.replace(/\D/g, "").replace(/^0/, "")}`;

      const result = await signUp(
        email.trim().toLowerCase(),
        password,
        fullName.trim(),
        normalizeUsername(username),
        normalizedPhone,
        getHiddenRegistrationAnswers(accountRole),
        accountRole
      );

      if (result.needsEmailConfirmation) {
        navigate("/verify-registration", {
          replace: true,
          state: {
            email: email.trim().toLowerCase(),
          },
        });
      } else {
        navigate("/complete-profile", { replace: true });
      }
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

  async function continueWithGoogle() {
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
      <section className="auth-card auth-card-wide signup-modern-card">
        <Link to="/" className="auth-back">
          <ArrowLeft size={17} />
          AFRINET home
        </Link>

        <div className="auth-brand-mark">A</div>

        <span className="section-kicker">
          CREATE YOUR AFRINET ACCOUNT
        </span>

        <h1>Create your account</h1>

        <p className="auth-description">
          Join AFRINET to connect, discover opportunities and grow.
        </p>

        <form className="auth-form" onSubmit={submit}>
          <label>Choose your account type</label>

          <div className="signup-account-grid">
            {accountOptions.map(({ value, title, description, Icon, color }) => (
              <button
                type="button"
                key={value}
                disabled={busy}
                aria-pressed={accountRole === value}
                onClick={() => setAccountRole(value)}
                className={`signup-account-card ${color} ${
                  accountRole === value ? "selected" : ""
                }`}
              >
                <span className="signup-account-icon">
                  <Icon size={21} />
                </span>

                <strong>{title}</strong>
                <small>{description}</small>

                <span className="signup-account-check">
                  {accountRole === value ? "Selected" : "Choose"}
                </span>
              </button>
            ))}
          </div>

          <label htmlFor="signup-name">Full name</label>
          <div className="auth-input-wrap">
            <UserRound size={17} />
            <input
              id="signup-name"
              autoComplete="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Your full name"
              required
            />
          </div>

          <label htmlFor="signup-username">Username</label>
          <div className="auth-input-wrap">
            <AtSign size={17} />
            <input
              id="signup-username"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="your_username"
              required
            />
          </div>

          <label htmlFor="signup-email">Email address</label>
          <div className="auth-input-wrap">
            <Mail size={17} />
            <input
              id="signup-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>

          <label htmlFor="signup-phone">Phone number</label>
          <div className="auth-input-wrap">
            <Phone size={17} />
            <span className="phone-prefix">+234</span>
            <input
              id="signup-phone"
              type="tel"
              inputMode="numeric"
              value={phone}
              onChange={(e) =>
                setPhone(
                  e.target.value
                    .replace(/[^\d]/g, "")
                    .replace(/^234/, "")
                    .replace(/^0/, "")
                )
              }
              placeholder="8012345678"
              required
            />
          </div>

          <label htmlFor="signup-password">Password</label>
          <div className="auth-input-wrap">
            <LockKeyhole size={17} />
            <input
              id="signup-password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              required
            />
          </div>

          <label htmlFor="signup-confirm">Confirm password</label>
          <div className="auth-input-wrap">
            <LockKeyhole size={17} />
            <input
              id="signup-confirm"
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Enter password again"
              required
            />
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
            {busy
              ? "Creating account..."
              : (
                <>
                  Continue to email verification
                  <ArrowRight size={18} />
                </>
              )}
          </button>

          <p className="signup-terms">
            A six-digit verification code will be sent to your
            email address.
          </p>
        </form>

        <div className="auth-or-divider">
          <span />
          OR CONTINUE WITH
          <span />
        </div>

        <button
          type="button"
          className="google-auth-card"
          onClick={continueWithGoogle}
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
          Already registered? <Link to="/login">Sign in</Link>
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
