
import { useEffect, useState, type FormEvent } from "react";
import { Save, UserRound, LoaderCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function ProfileForm() {
  const { profile, updateProfile, loading: authLoading } = useAuth();

  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [bio, setBio] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!profile) return;
    setFullName(profile.full_name || "");
    setUsername(profile.username || "");
    setPhone(profile.phone || "");
    setLocation(profile.location || "");
    setBio(profile.bio || "");
  }, [profile]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");

    try {
      await updateProfile({
        full_name: fullName.trim(),
        username: username.trim(),
        phone: phone.trim(),
        location: location.trim(),
        bio: bio.trim(),
      });
      setMessage("Your profile has been updated.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update your profile."
      );
    } finally {
      setSaving(false);
    }
  }

  if (authLoading) {
    return (
      <div className="profile-form-loading">
        <LoaderCircle className="animate-spin" size={22} />
        <span>Loading your profile...</span>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="profile-form-message" role="alert">
        Your profile could not be loaded. Please sign in again.
      </div>
    );
  }

  return (
    <section className="profile-form-panel">
      <div className="profile-form-heading">
        <span className="profile-form-icon"><UserRound size={22} /></span>
        <div>
          <h2>Personal information</h2>
          <p>Keep your AFRINET account details up to date.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="profile-form">
        <label>
          Full name
          <input
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            maxLength={80}
            autoComplete="name"
            required
          />
        </label>

        <label>
          Username
          <input
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            maxLength={30}
            autoComplete="username"
            placeholder="Choose a username"
          />
        </label>

        <label>
          Phone number
          <input
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            maxLength={24}
            autoComplete="tel"
            placeholder="+234..."
          />
        </label>

        <label>
          Location
          <input
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            maxLength={120}
            autoComplete="address-level2"
            placeholder="City, state"
          />
        </label>

        <label>
          About you
          <textarea
            value={bio}
            onChange={(event) => setBio(event.target.value)}
            maxLength={500}
            rows={4}
            placeholder="Tell people a little about yourself."
          />
        </label>

        <div className="profile-form-role">
          <span>Account role</span>
          <strong>{profile.account_role}</strong>
          <small>Your role is managed through AFRINET account settings.</small>
        </div>

        {message && <p className="profile-form-success" role="status">{message}</p>}
        {error && <p className="profile-form-error" role="alert">{error}</p>}

        <button type="submit" disabled={saving}>
          {saving ? <LoaderCircle className="animate-spin" size={17} /> : <Save size={17} />}
          {saving ? "Saving profile..." : "Save changes"}
        </button>
      </form>
    </section>
  );
}
