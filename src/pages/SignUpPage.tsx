import { useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, UserRound, AtSign, Mail, Phone, LockKeyhole } from "lucide-react";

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
import type { JoinReason, PreRegistrationAnswers, UserRole } from "../types/onboarding";

const roleInfo: Record<AccountRole, { title: string; description: string }> = {
  customer: { title: "Customer account", description: "Discover services, products and businesses." },
  professional: { title: "Professional account", description: "Showcase your skills and receive job requests." },
  seller: { title: "Seller account", description: "Create your store and manage product orders." },
  both: { title: "Combined account", description: "Use AFRINET as a professional and a seller." },
};

export default function SignUpPage() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const requestedRole = params.get("role");
  const initialRole: AccountRole =
    requestedRole === "professional" || requestedRole === "seller" || requestedRole === "both"
      ? requestedRole : "customer";

  const [accountRole, setAccountRole] = useState<AccountRole>(initialRole);
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [joinReason, setJoinReason] = useState<JoinReason>("find_professional");
  const [userRole, setUserRole] = useState<UserRole>("customer");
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

    if (issue) return setError(issue);
    if (password !== confirmPassword) return setError("Your passwords do not match.");
    if (phone.replace(/\D/g, "").length < 10) return setError("Enter a valid phone number.");

    const selectedRole: AccountRole =
      userRole === "professional" ? "professional" :
      ["business_owner", "reseller", "wholesaler"].includes(userRole) ? "seller" :
      userRole === "multiple_roles" ? "both" : accountRole;

    const preRegistration: PreRegistrationAnswers = {
      join_reason: joinReason,
      user_role: userRole,
    };

    setBusy(true);
    try {
      const result = await signUp(
        email,
        password,
        fullName,
        normalizeUsername(username),
        `+234${phone.replace(/\D/g, "").replace(/^0/, "")}`,
        preRegistration,
        selectedRole
      );

      if (result.needsEmailConfirmation) {
        navigate("/verify-registration", {
          replace: true,
          state: { email: email.trim().toLowerCase() },
        });
      } else {
        navigate("/complete-profile", { replace: true });
      }
    } catch (err) {
      setError(readableAuthError(err instanceof Error ? err.message : ""));
    } finally {
      setBusy(false);
    }
  }

  const role = roleInfo[accountRole];

  return (
    <main className="auth-page">
      <section className="auth-card auth-card-wide">
        <Link to="/" className="auth-back"><ArrowLeft size={17} /> AFRINET home</Link>
        <div className="auth-brand-mark">A</div>
        <span className="section-kicker">CREATE YOUR AFRINET ACCOUNT</span>
        <h1>{role.title}</h1>
        <p className="auth-description">{role.description}</p>

        <form className="auth-form" onSubmit={submit}>
          <label>Choose account type</label>
          <select value={accountRole} onChange={e => setAccountRole(e.target.value as AccountRole)}>
            <option value="customer">Customer</option>
            <option value="professional">Professional</option>
            <option value="seller">Seller / Business</option>
            <option value="both">Professional and Seller</option>
          </select>

          <label htmlFor="signup-name">Full name</label>
          <div className="auth-input-wrap">
            <UserRound size={17} />
            <input id="signup-name" autoComplete="name" value={fullName}
              onChange={e => setFullName(e.target.value)} placeholder="Your full name" required />
          </div>

          <label htmlFor="signup-username">Username</label>
          <div className="auth-input-wrap">
            <AtSign size={17} />
            <input id="signup-username" autoComplete="username" value={username}
              onChange={e => setUsername(e.target.value)} placeholder="your_username" required />
          </div>

          <label htmlFor="signup-email">Email address</label>
          <div className="auth-input-wrap">
            <Mail size={17} />
            <input id="signup-email" type="email" autoComplete="email" value={email}
              onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required />
          </div>

          <label htmlFor="signup-phone">Phone number</label>
          <div className="auth-input-wrap">
            <Phone size={17} />
            <span className="phone-prefix">+234</span>
            <input id="signup-phone" type="tel" inputMode="numeric" value={phone}
              onChange={e => setPhone(e.target.value.replace(/[^\d]/g, "").replace(/^234/, "").replace(/^0/, ""))}
              placeholder="8012345678" required />
          </div>

          <label htmlFor="signup-password">Password</label>
          <div className="auth-input-wrap">
            <LockKeyhole size={17} />
            <input id="signup-password" type="password" autoComplete="new-password"
              value={password} onChange={e => setPassword(e.target.value)}
              placeholder="At least 8 characters" required />
          </div>

          <label htmlFor="signup-confirm">Confirm password</label>
          <div className="auth-input-wrap">
            <LockKeyhole size={17} />
            <input id="signup-confirm" type="password" autoComplete="new-password"
              value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)}
              placeholder="Enter password again" required />
          </div>

          <div className="signup-divider" />
          <h2>How will you use AFRINET?</h2>

          <label htmlFor="join-reason">Why are you joining?</label>
          <select id="join-reason" value={joinReason}
            onChange={e => setJoinReason(e.target.value as JoinReason)}>
            <option value="find_professional">Find professionals</option>
            <option value="buy_products">Buy products</option>
            <option value="sell_products">Sell products</option>
            <option value="offer_services">Offer services</option>
            <option value="grow_business">Grow my business</option>
          </select>

          <label htmlFor="signup-activity">Your activity</label>
          <select id="signup-activity" value={userRole}
            onChange={e => setUserRole(e.target.value as UserRole)}>
            <option value="customer">Customer</option>
            <option value="professional">Professional</option>
            <option value="business_owner">Business owner</option>
            <option value="reseller">Reseller</option>
            <option value="wholesaler">Wholesaler</option>
            <option value="multiple_roles">Multiple roles</option>
          </select>

          {error && <p className="auth-error" role="alert">{error}</p>}

          <button className="auth-submit" type="submit" disabled={busy}>
            {busy ? "Creating account..." : <>Continue to email verification <ArrowRight size={17} /></>}
          </button>

          <p className="signup-terms">
            A six-digit verification code will be sent to your email address.
          </p>
        </form>

        <p className="auth-switch">Already registered? <Link to="/login">Sign in</Link></p>
      </section>
    </main>
  );
}
