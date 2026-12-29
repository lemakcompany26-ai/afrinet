import { useState } from "react";
import { Camera, MapPin, BriefcaseBusiness, Upload } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import { requireSupabase } from "../lib/supabase";
import { uploadAfrinetImage } from "../lib/media";
import { getCurrentLocation } from "../lib/geolocation";

export default function ProfessionalSetupPage() {
  const { user, profile, refreshProfile } = useAuth();
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState(profile?.location || "");
  const [price, setPrice] = useState("");
  const [priceType, setPriceType] = useState("fixed");
  const [phone, setPhone] = useState("");
  const [availability, setAvailability] = useState("available");

  const [profilePhoto, setProfilePhoto] = useState<File | null>(null);
  const [samples, setSamples] = useState<File[]>([]);
  const [gps, setGps] = useState<{ latitude: number; longitude: number } | null>(null);

  const [busy, setBusy] = useState(false);
  const [gpsBusy, setGpsBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function captureGps() {
    try {
      setGpsBusy(true);
      setMessage("");

      const result = await getCurrentLocation();

      setGps({
        latitude: result.latitude,
        longitude: result.longitude,
      });

      setMessage("Your location has been captured.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "GPS failed.");
    } finally {
      setGpsBusy(false);
    }
  }

  function chooseSamples(files: FileList | null) {
    if (!files) return;

    const selected = Array.from(files).slice(0, 3);
    setSamples(selected);
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    if (!user) {
      setMessage("Please sign in first.");
      return;
    }

    if (samples.length !== 3) {
      setMessage("Upload exactly three work sample images.");
      return;
    }

    if (!gps) {
      setMessage("Capture your GPS location before submitting.");
      return;
    }

    try {
      setBusy(true);
      setMessage("");

      const db = requireSupabase();

      let avatarUrl = profile?.avatar_url || null;

      if (profilePhoto) {
        avatarUrl = await uploadAfrinetImage(
          profilePhoto,
          "professional-profile"
        );
      }

      const sampleUrls = await Promise.all(
        samples.map((file) =>
          uploadAfrinetImage(file, "professional-work")
        )
      );

      const { error: profileError } = await db
        .from("profiles")
        .update({
          display_name: profile?.full_name || user.email?.split("@")[0],
          phone: phone.trim(),
          avatar_url: avatarUrl,
          location: location.trim(),
          gps_latitude: gps.latitude,
          gps_longitude: gps.longitude,
          account_role: "professional",
          availability_status: availability,
          verification_status: "pending",
          profile_completed_at: new Date().toISOString(),
        })
        .eq("id", user.id);

      if (profileError) throw profileError;

      const { error: serviceError } = await db
        .from("fix_services")
        .insert({
          provider_id: user.id,
          title: title.trim(),
          category: category.trim(),
          description: description.trim(),
          location: location.trim(),
          price: Number(price),
          price_type: priceType,
          image_url: sampleUrls[0],
          work_sample_urls: sampleUrls,
          gps_latitude: gps.latitude,
          gps_longitude: gps.longitude,
          availability_status: availability,
          verification_status: "pending",
          is_active: false,
        });

      if (serviceError) throw serviceError;

      await refreshProfile();

      setMessage(
        "Your professional profile has been submitted. Your listing will appear in NaijaFix after verification."
      );

      setTimeout(() => navigate("/account"), 1600);
    } catch (err) {
      setMessage(
        err instanceof Error
          ? err.message
          : "Could not submit your professional profile."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="dashboard-page">
      <section className="dashboard-welcome">
        <div>
          <span className="section-kicker">PROFESSIONAL REGISTRATION</span>
          <h1>Build your professional profile.</h1>
          <p>
            Add your service details, work samples and location. Your listing
            remains unpublished until verification.
          </p>
        </div>
        <div className="welcome-symbol">
          <BriefcaseBusiness size={34} />
        </div>
      </section>

      <form className="auth-card" onSubmit={handleSubmit}>
        <h2>Profile and service details</h2>

        <label className="form-label">Profile photo</label>
        <input
          className="form-input"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(event) =>
            setProfilePhoto(event.target.files?.[0] || null)
          }
        />

        <label className="form-label">Service or gig title</label>
        <input
          className="form-input"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="e.g. Professional electrician"
          required
        />

        <label className="form-label">Service category</label>
        <input
          className="form-input"
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          placeholder="e.g. Electrical services"
          required
        />

        <label className="form-label">Full service description</label>
        <textarea
          className="form-input"
          rows={5}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Describe your skills, experience and services..."
          required
        />

        <label className="form-label">Work sample images — exactly 3</label>
        <input
          className="form-input"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          onChange={(event) => chooseSamples(event.target.files)}
          required
        />
        <p className="auth-description">
          Selected: {samples.length} of 3 images.
        </p>

        <label className="form-label">Contact phone number</label>
        <input
          className="form-input"
          type="tel"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          placeholder="+234..."
          required
        />

        <label className="form-label">Service location / address</label>
        <input
          className="form-input"
          value={location}
          onChange={(event) => setLocation(event.target.value)}
          placeholder="Town, area, city"
          required
        />

        <button
          type="button"
          className="button button-secondary"
          onClick={captureGps}
          disabled={gpsBusy}
        >
          <MapPin size={18} />
          {gpsBusy ? "Getting location..." : "Use my current GPS location"}
        </button>

        {gps && (
          <p className="auth-description">
            GPS captured: {gps.latitude.toFixed(5)}, {gps.longitude.toFixed(5)}
          </p>
        )}

        <label className="form-label">Starting price (₦)</label>
        <input
          className="form-input"
          type="number"
          min="0"
          step="0.01"
          value={price}
          onChange={(event) => setPrice(event.target.value)}
          required
        />

        <label className="form-label">Pricing method</label>
        <select
          className="form-input"
          value={priceType}
          onChange={(event) => setPriceType(event.target.value)}
        >
          <option value="fixed">Fixed price</option>
          <option value="hourly">Per hour</option>
          <option value="negotiable">Negotiable</option>
        </select>

        <label className="form-label">Availability</label>
        <select
          className="form-input"
          value={availability}
          onChange={(event) => setAvailability(event.target.value)}
        >
          <option value="available">Available</option>
          <option value="busy">Busy</option>
          <option value="offline">Offline</option>
        </select>

        {message && <p className="auth-description">{message}</p>}

        <button
          className="button button-primary"
          type="submit"
          disabled={busy}
        >
          <Upload size={18} />
          {busy ? "Submitting profile..." : "Submit for verification"}
        </button>
      </form>
    </main>
  );
}
