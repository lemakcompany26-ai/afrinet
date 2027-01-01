
import { useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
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

import type { AccountRole } from "../types/auth";
import type {
  JoinReason,
  PreRegistrationAnswers,
  UserRole,
} from "../types/onboarding";

const roleDetails: Record<
  AccountRole,
  {
    title: string;
    description: string;
    joinReason: JoinReason;
    userRole: UserRole;
  }
> = {
  customer: {
    title: "Customer account",
    description:
      "Discover services and products, contact providers and manage purchases.",
    joinReason: "find_professional",
    userRole: "customer",
  },
  professional: {
    title: "Work professional account",
    description:
      "Build your work profile, showcase your skills and receive job requests.",
    joinReason: "offer_services",
    userRole: "professional",
  },
  seller: {
    title: "Seller / business account",
    description:
      "Create your store, publish products and manage customer orders.",
    joinReason: "sell_products",
    userRole: "business_owner",
  },
  both: {
    title: "Combined account",
    description:
      "Use AFRINET as both a seller and a work professional.",
    joinReason: "grow_business",
    userRole: "multiple_roles",
  },
};

export default function SignUpPage() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const rawRole = searchParams.get("role");

  const accountRole: AccountRole =
    rawRole === "professional" ||
    rawRole === "seller" ||
    rawRole === "both"
      ? rawRole
      : "customer";

  const role = roleDetails[accountRole];

  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [joinReason, setJoinReason] = useState<JoinReason>(
    role.joinReason
  );

  const [userRole, setUserRole] = useState<UserRole>(
    role.userRole
  );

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

    if (password !== confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }

  const Registration: PreRegistrationAnswers = {
  join_reason: joinReason,
  user_role: userRole,
};

// Convert the actual selected registration activity
// into the account role stored in Supabase.
const selectedAccountRole: AccountRole =
  userRole === "professional"
    ? "professional"
    : userRole === "business_owner" ||
        userRole === "reseller" ||
        userRole === "wholesaler"
      ? "seller"
      : userRole === "multiple_roles"
        ? "both"
        : accountRole;

setBusy(true);

try {
  const result = await signUp(
    email,
    password,
    fullName.trim(),
    normalizeUsername(username),
    preRegistration,
    selectedAccountRole
  );

  if (result.needsEmailConfirmation) {
    setMessage(
      "Your AFRINET account has been created. Check your email and verify your address. After verification, AFRINET will open the correct dashboard for your account type."
    );
    return;
  }

  navigate("/complete-profile", { replace: true });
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
      <section className="auth-card auth-card-wide">
        <Link to="/join" className="auth-back">
          <ArrowLeft size={17} />
          Change account type
        </Link>

        <div className="auth-brand-mark">A</div>

        <span className="section-kicker">
          CREATE YOUR AFRINET ACCOUNT
        </span>

        <h1>{role.title}</h1>
        <p className="auth-description">{role.description}</p>

        <form onSubmit={handleSubmit} className="auth-form">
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
              onClick={() =>
                setShowPassword((value) => !value)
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
              onChange={(event) =>
                setConfirmPassword(event.target.value)
              }
              placeholder="Enter your password again"
              minLength={8}
              required
            />

            <button
              type="button"
              className="password-toggle"
              onClick={() =>
                setShowConfirmPassword((value) => !value)
              }
              aria-label={
                showConfirmPassword
                  ? "Hide password"
                  : "Show password"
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
            <span className="signup-section-number">01</span>
            <div>
              <h2>Two quick questions</h2>
              <p>Confirm how you plan to use AFRINET.</p>
            </div>
          </div>

          <label htmlFor="join-reason">
            Why are you joining AFRINET?
          </label>

          <select
            id="join-reason"
            value={joinReason}
            onChange={(event) =>
              setJoinReason(event.target.value as JoinReason)
            }
          >
            <option value="find_professional">
              Find professionals
            </option>
            <option value="buy_products">Buy products</option>
            <option value="sell_products">Sell products</option>
            <option value="offer_services">Offer my services</option>
            <option value="grow_business">Grow my business</option>
          </select>

          <label htmlFor="user-role">Your account activity</label>

          <select
            id="user-role"
            value={userRole}
            onChange={(event) =>
              setUserRole(event.target.value as UserRole)
            }
          >
            <option value="customer">Customer</option>
            <option value="professional">Professional</option>
            <option value="business_owner">Business owner</option>
            <option value="reseller">Reseller</option>
            <option value="wholesaler">Wholesaler</option>
            <option value="multiple_roles">Multiple roles</option>
          </select>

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
            By registering, you agree to provide accurate information
            and follow AFRINET's marketplace terms and policies.
          </p>
        </form>

        <p className="auth-switch">
          Already registered? <Link to="/login">Sign in</Link>
        </p>
      </section>
    </main>
  );
}
