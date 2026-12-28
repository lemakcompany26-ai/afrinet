import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Eye, EyeOff, LockKeyhole, Mail, UserRound, AtSign } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { readableAuthError } from "../lib/authErrors";
import {
  normalizeUsername,
  validateEmail,
  validateFullName,
  validatePassword,
  validateUsername,
} from "../lib/validators";

export default function SignUpPage() {
  const { signUp } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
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

    setBusy(true);

    try {
      const result = await signUp(
        email,
        password,
        fullName,
        normalizeUsername(username)
      );

      if (result.needsEmailConfirmation) {
        setMessage("Account created. Check your email for the verification link before signing in.");
      } else {
        navigate("/complete-profile", { replace: true });
      }
    } catch (err) {
      setError(readableAuthError(err instanceof Error ? err.message : ""));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card auth-card-wide">
        <Link to="/" className="auth-back"><ArrowLeft size={17} /> AFRINET home</Link>

        <div className="auth-brand-mark">A</div>
        <span className="section-kicker">JOIN THE AFRINET COMMUNITY</span>
        <h1>Create your account</h1>
        <p className="auth-description">
          One account to discover professionals, businesses and opportunities.
        </p>

        <form onSubmit={handleSubmit} className="auth-form">
          <label htmlFor="signup-name">Full name</label>
          <div className="auth-input-wrap">
            <UserRound size={17} />
            <input
              id="signup-name"
              autoComplete="name"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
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
              onChange={(event) => setUsername(event.target.value)}
              placeholder="your_username"
              maxLength={24}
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

          <p className="auth-hint">Use at least 8 characters, including a letter and a number.</p>

          {error && <p className="auth-error" role="alert">{error}</p>}
          {message && <p className="auth-success" role="status">{message}</p>}

          <button className="auth-submit" type="submit" disabled={busy}>
            {busy ? "Creating account..." : "Create AFRINET account"}
          </button>
        </form>

        <p className="auth-switch">
          Already registered? <Link to="/login">Sign in</Link>
        </p>
      </section>
    </main>
  );
}
