
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Save, UserRound, Camera, LoaderCircle } from "lucide-react";
import { getMyProfile, saveMyProfile } from "../lib/social";
import { uploadUserImage } from "../lib/uploads";
import type { AccountType, UserProfile } from "../types/social";

const accountTypes: AccountType[] = [
  "customer", "professional", "seller", "business", "both",
];

export default function ProfilePage() {
  const fileRef = useRef<HTMLInputElement>(null);

  const [profile, setProfile] = useState<Partial<UserProfile>>({
    display_name: "",
    username: "",
    avatar_url: "",
    bio: "",
    location: "",
    account_type: "customer",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [preview, setPreview] = useState("");

  useEffect(() => {
    let active = true;

    getMyProfile()
      .then((data) => {
        if (active && data) {
          setProfile(data);
          setPreview(data.avatar_url || "");
        }
      })
      .catch((error) => {
        if (active) setMessage(error.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  function update(field: keyof UserProfile, value: string) {
    setProfile((current) => ({ ...current, [field]: value }));
  }

  async function selectPhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setMessage("");
    setUploading(true);

    const localPreview = URL.createObjectURL(file);
    setPreview(localPreview);

    try {
      const url = await uploadUserImage(file, "avatars");
      setProfile((current) => ({ ...current, avatar_url: url }));
      setPreview(url);
      setMessage("Profile photo uploaded. Save your profile to apply it.");
    } catch (error) {
      setPreview(profile.avatar_url || "");
      setMessage(error instanceof Error ? error.message : "Photo upload failed.");
    } finally {
      URL.revokeObjectURL(localPreview);
      setUploading(false);
      event.target.value = "";
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage("");

    try {
      await saveMyProfile(profile);
      setMessage("Your profile has been saved.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to save profile.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="social-page">Loading profile...</div>;

  return (
    <section className="social-page afrinet-profile-editor">
      <div className="social-page-heading">
        <div>
          <span className="social-eyebrow">YOUR ACCOUNT</span>
          <h1>My profile</h1>
          <p>Manage how people see you on AFRINET.</p>
        </div>
        <UserRound size={30} />
      </div>

      <form className="social-form" onSubmit={submit}>
        <div className="profile-photo-upload">
          <div className="profile-photo-preview">
            {preview ? (
              <img src={preview} alt="Profile preview" />
            ) : (
              <UserRound size={38} />
            )}
            {uploading && (
              <span className="profile-upload-overlay">
                <LoaderCircle className="upload-spinner" size={25} />
              </span>
            )}
          </div>

          <div>
            <strong>Profile photo</strong>
            <p>Choose a photo from your device. JPG, PNG or WEBP, up to 8 MB.</p>
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={selectPhoto}
              hidden
            />
            <button
              type="button"
              className="profile-photo-button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
            >
              <Camera size={16} />
              {uploading ? "Uploading..." : "Choose photo"}
            </button>
          </div>
        </div>

        <label>
          Display name
          <input
            value={profile.display_name || ""}
            onChange={(e) => update("display_name", e.target.value)}
            required
            maxLength={80}
          />
        </label>

        <label>
          Username
          <input
            value={profile.username || ""}
            onChange={(e) => update("username", e.target.value)}
            placeholder="yourusername"
            maxLength={30}
          />
        </label>

        <label>
          Location
          <input
            value={profile.location || ""}
            onChange={(e) => update("location", e.target.value)}
            placeholder="City, State"
            maxLength={180}
          />
        </label>

        <label>
          Account type
          <select
            value={profile.account_type || "customer"}
            onChange={(e) => update("account_type", e.target.value)}
          >
            {accountTypes.map((type) => (
              <option value={type} key={type}>
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </option>
            ))}
          </select>
        </label>

        <label>
          About me
          <textarea
            value={profile.bio || ""}
            onChange={(e) => update("bio", e.target.value)}
            maxLength={500}
            rows={4}
            placeholder="Tell people a little about yourself or your business."
          />
        </label>

        {message && <p className="social-message" role="status">{message}</p>}

        <button className="social-primary-button" disabled={saving || uploading}>
          <Save size={17} /> {saving ? "Saving..." : "Save profile"}
        </button>
      </form>
    </section>
  );
}
