import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { MapPin, UserRound, BriefcaseBusiness, Store } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import type { AccountType } from "../types/auth";
import { readableAuthError } from "../lib/authErrors";
import { validateFullName, validateUsername, normalizeUsername } from "../lib/validators";

export default function CompleteProfilePage() {
  const { user, profile, updateProfile } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(profile?.full_name ?? user?.user_metadata?.full_name ?? "");
  const [username, setUsername] = useState(profile?.username ?? user?.user_metadata?.username ?? "");
  const [location, setLocation] = useState(profile?.location ?? "");
  const [accountType, setAccountType] = useState<AccountType>(profile?.account_type ?? "customer");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const validationError =
      validateFullName(fullName) || validateUsername(username);

    if (validationError) {
      setError(validationError);
      return;
    }

    if (!user) {
      setError("Your session has expired. Please sign in again.");
      return;
    }

    setBusy(true);

    try {
      await updateProfile({
        full_name: fullName.trim(),
        username: normalizeUsername(username),
        location: location.trim() || null,
        account_type: accountType,
        profile_completed: true,
      });

      navigate("/account", { replace: true });
    } catch (err) {
      setError(readableAuthError(err instanceof Error ? err.message : ""));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card auth-card-wide">
        <div className="auth-brand-mark">A</div>
        <span className="section-kicker">ONE MORE STEP</span>
        <h1>Complete your profile</h1>
        <p className="auth-description">
          Tell the AFRINET community a little about how you plan to use the platform.
        </p>

        <form onSubmit={handleSubmit} className="auth-form">
          <label htmlFor="profile-name">Full name</label>
          <div className="auth-input-wrap">
            <UserRound size={17} />
            <input
              id="profile-name"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              autoComplete="name"
              required
            />
          </div>

          <label htmlFor="profile-username">Username</label>
          <div className="auth-input-wrap">
            <span className="username-prefix">@</span>
            <input
              id="profile-username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              maxLength={24}
              required
            />
          </div>

          <label htmlFor="profile-location">City or state (optional)</label>
          <div className="auth-input-wrap">
            <MapPin size={17} />
            <input
              id="profile-location"
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              placeholder="e.g. Ibadan, Oyo State"
            />
          </div>

          <label htmlFor="account-type">How will you use AFRINET?</label>
          <div className="account-type-options">
            {([
              ["customer", "Customer", UserRound],
              ["professional", "Professional", BriefcaseBusiness],
              ["business", "Business owner", Store],
              ["both", "Both", BriefcaseBusiness],
            ] as const).map(([value, label, Icon]) => (
              <button
                key={value}
                type="button"
                className={accountType === value ? "account-type selected" : "account-type"}
                onClick={() => setAccountType(value)}
                aria-pressed={accountType === value}
              >
                <Icon size={17} />
                <span>{label}</span>
              </button>
            ))}
          </div>

          {error && <p className="auth-error" role="alert">{error}</p>}

          <button className="auth-submit" type="submit" disabled={busy}>
            {busy ? "Saving profile..." : "Save and continue"}
          </button>
        </form>
      </section>
    </main>
  );
}
