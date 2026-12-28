
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  AtSign,
  CheckCircle2,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  UserRound,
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
import type {
  JoinReason,
  PreRegistrationAnswers,
  UserRole,
} from "../types/onboarding";

const joinReasons: {
  value: JoinReason;
  label: string;
  description: string;
}[] = [
  {
    value: "find_professional",
    label: "Find a professional",
    description: "Hire trusted people for jobs and services.",
  },
  {
    value: "buy_products",
    label: "Buy products",
    description: "Discover products from businesses and sellers.",
  },
  {
    value: "sell_products",
    label: "Sell products",
    description: "List products and grow my sales.",
  },
  {
    value: "offer_services",
    label: "Offer my services",
    description: "Find customers and get more work.",
  },
  {
    value: "grow_business",
    label: "Grow my business",
    description: "Connect with customers and opportunities.",
  },
];

const userRoles: {
  value: UserRole;
  label: string;
  description: string;
}[] = [
  {
    value: "customer",
    label: "Customer",
    description: "I mainly want to buy or hire.",
  },
  {
    value: "professional",
    label: "Professional / Freelancer",
    description: "I provide skills, jobs or services.",
  },
  {
    value: "business_owner",
    label: "Business owner",
    description: "I own or manage a business.",
  },
  {
    value: "reseller",
    label: "Reseller",
    description: "I buy and resell products.",
  },
  {
    value: "wholesaler",
    label: "Wholesaler",
    description: "I sell products in bulk.",
  },
  {
    value: "multiple_roles",
    label: "More than one role",
    description: "I want to buy, sell and offer services.",
  },
];

export default function SignUpPage() {
  const { signUp } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [joinReason, setJoinReason] = useState<JoinReason | "">("");
  const [userRole, setUserRole] = useState<UserRole | "">("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");

    const validationError =
      validateFullName(fullName) ||
      validateUsername(username) ||
      validateEmail(email) ||
      validatePassword(password);

    if (validationError) {
      setError(validationError);
      return;
    }

    if (!joinReason) {
      setError("Please tell us why you are joining AFRINET.");
      return;
    }

    if (!userRole) {
      setError("Please select the role that best describes you.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }

    const preRegistration: PreRegistrationAnswers = {
      join_reason: joinReason,
      user_role: userRole,
    };

    setBusy(true);

    try {
      const result = await signUp(
        email,
        password,
        fullName.trim(),
        normalizeUsername(username),
        preRegistration
      );

      if (result.needsEmailConfirmation) {
        setMessage(
          "Your AFRINET account has been created. Check your email and verify your address before signing in."
        );
        return;
      }

      navigate("/complete-profile", { replace: true });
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
      <section className="auth-card auth-card-wide">
        <Link to="/" className="auth-back">
          <ArrowLeft size={17} />
          AFRINET home
        </Link>

        <div className="auth-brand-mark">A</div>

        <span className="section-kicker">
          JOIN THE AFRINET COMMUNITY
        </span>

        <h1>Create your account</h1>

        <p className="auth-description">
          One account to discover professionals, businesses,
          products and opportunities across AFRINET.
        </p>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="signup-section-heading">
            <span className="signup-section-number">01</span>
            <div>
              <h2>Your account details</h2>
              <p>Enter the details you will use to access AFRINET.</p>
            </div>
          </div>

          <label htmlFor="signup-name">Full name</label>
          <div className="auth-input-wrap">
            <UserRound size={17} />
            <input
              id="signup-name"
              type="text"
              autoComplete="name"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              placeholder="Your full name"
              maxLength={80}
              required
            />
          </div>

          <label htmlFor="signup-username">Username</label>
          <div className="auth-input-wrap">
            <AtSign size={17} />
            <input
              id="signup-username"
              type="text"
              autoComplete="username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              placeholder="your_username"
              maxLength={24}
              required
            />
          </div>
          <p className="auth-hint">
            Use 3–24 characters: lowercase letters, numbers and underscores.
          </p>

          <label htmlFor="signup-email">Email address</label>
          <div className="auth-input-wrap">
            <Mail size={17} />
            <input
              id="signup-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>

          <label htmlFor="signup-password">Password</label>
          <div className="auth-input-wrap">
            <LockKeyhole size={17} />
            <input
              id="signup-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="At least 8 characters"
              minLength={8}
              required
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword((current) => !current)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>

          <label htmlFor="signup-confirm-password">
            Confirm password
          </label>
          <div className="auth-input-wrap">
            <LockKeyhole size={17} />
            <input
              id="signup-confirm-password"
              type={showConfirmPassword ? "text" : "password"}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              placeholder="Enter your password again"
              minLength={8}
              required
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() =>
                setShowConfirmPassword((current) => !current)
              }
              aria-label={
                showConfirmPassword
                  ? "Hide confirm password"
                  : "Show confirm password"
              }
            >
              {showConfirmPassword ? (
                <EyeOff size={17} />
              ) : (
                <Eye size={17} />
              )}
            </button>
          </div>

          <p className="auth-hint">
            Use at least 8 characters, including a letter and a number.
          </p>

          <div className="signup-divider" />

          <div className="signup-section-heading">
            <span className="signup-section-number">02</span>
            <div>
              <h2>Two quick questions</h2>
              <p>
                Help us understand what you want to do on AFRINET.
              </p>
            </div>
          </div>

          <fieldset className="signup-fieldset">
            <legend>
              1. Why are you joining AFRINET?
            </legend>

            <div className="signup-choice-list">
              {joinReasons.map((option) => (
                <label
                  className={`signup-choice ${
                    joinReason === option.value ? "selected" : ""
                  }`}
                  key={option.value}
                >
                  <input
                    type="radio"
                    name="join-reason"
                    value={option.value}
                    checked={joinReason === option.value}
                    onChange={() => setJoinReason(option.value)}
                    required
                  />
                  <span className="signup-choice-indicator" />
                  <span className="signup-choice-copy">
                    <strong>{option.label}</strong>
                    <small>{option.description}</small>
                  </span>
                  {joinReason === option.value && (
                    <CheckCircle2
                      size={18}
                      className="signup-choice-check"
                    />
                  )}
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="signup-fieldset">
            <legend>
              2. Which role best describes you?
            </legend>

            <div className="signup-choice-list">
              {userRoles.map((option) => (
                <label
                  className={`signup-choice ${
                    userRole === option.value ? "selected" : ""
                  }`}
                  key={option.value}
                >
                  <input
                    type="radio"
                    name="user-role"
                    value={option.value}
                    checked={userRole === option.value}
                    onChange={() => setUserRole(option.value)}
                    required
                  />
                  <span className="signup-choice-indicator" />
                  <span className="signup-choice-copy">
                    <strong>{option.label}</strong>
                    <small>{option.description}</small>
                  </span>
                  {userRole === option.value && (
                    <CheckCircle2
                      size={18}
                      className="signup-choice-check"
                    />
                  )}
                </label>
              ))}
            </div>
          </fieldset>

          {error && (
            <p className="auth-error" role="alert">
              {error}
            </p>
          )}

          {message && (
            <div className="auth-success" role="status">
              <CheckCircle2 size={18} />
              <span>{message}</span>
            </div>
          )}

          <button
            className="auth-submit"
            type="submit"
            disabled={busy}
          >
            {busy ? (
              "Creating your account..."
            ) : (
              <>
                Create AFRINET account
                <ArrowRight size={17} />
              </>
            )}
          </button>

          <p className="signup-terms">
            By creating an account, you agree to use AFRINET
            responsibly and provide accurate registration information.
          </p>
        </form>

        <p className="auth-switch">
          Already registered? <Link to="/login">Sign in</Link>
        </p>
      </section>
    </main>
  );
}
