
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { Link } from "react-router-dom";
import {
  Plus,
  BriefcaseBusiness,
  Eye,
  EyeOff,
  ImagePlus,
  X,
} from "lucide-react";
import {
  createFixService,
  getMyProfessionalServices,
  updateFixService,
} from "../lib/marketplace";
import {
  uploadUserImage,
  uploadMultipleUserImages,
} from "../lib/uploads";
import NigeriaLocationFields, {
  type NigeriaLocationValue,
} from "../components/NigeriaLocationFields";
import type { FixService } from "../types/marketplace";

const emptyLocation: NigeriaLocationValue = {
  location_state: "",
  location_lga: "",
  location_area: "",
  street_address: "",
  gps_latitude: null,
  gps_longitude: null,
  location_sharing_enabled: false,
};

const initialForm = {
  title: "",
  description: "",
  category: "General services",
  location: "",
  price: "",
  price_type: "quote" as "fixed" | "hourly" | "quote",
};

export default function ProfessionalServicesPage() {
  const coverRef = useRef<HTMLInputElement>(null);
  const portfolioRef = useRef<HTMLInputElement>(null);

  const [services, setServices] = useState<FixService[]>([]);
  const [form, setForm] = useState(initialForm);
  const [location, setLocation] =
    useState<NigeriaLocationValue>(emptyLocation);
  const [coverUrl, setCoverUrl] = useState("");
  const [portfolioUrls, setPortfolioUrls] = useState<string[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function loadServices() {
    setLoading(true);
    try {
      setServices(await getMyProfessionalServices());
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load services."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadServices();
  }, []);

  async function selectCover(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError("");

    try {
      const url = await uploadUserImage(file, "professional-services");
      setCoverUrl(url);
      setNotice("Cover photo uploaded.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Cover upload failed.");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  async function selectPortfolio(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;

    setUploading(true);
    setError("");

    try {
      const urls = await uploadMultipleUserImages(
        files,
        "professional-portfolio"
      );
      setPortfolioUrls((current) =>
        [...current, ...urls].slice(0, 8)
      );
      setNotice(`${urls.length} work sample photo(s) uploaded.`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Portfolio upload failed."
      );
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  async function publish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");

    if (!location.location_state || !location.location_lga ||
        !location.street_address.trim()) {
      setError("Complete your state, LGA and street address.");
      return;
    }

    if (
      form.price_type !== "quote" &&
      (!form.price || Number(form.price) < 0)
    ) {
      setError("Enter a valid service price.");
      return;
    }

    setBusy(true);

    try {
      await createFixService({
        title: form.title.trim(),
        description: form.description.trim(),
        category: form.category.trim(),
        location: [
          location.location_area,
          location.location_lga,
          location.location_state,
        ].filter(Boolean).join(", "),
        location_state: location.location_state,
        location_lga: location.location_lga,
        location_area: location.location_area,
        street_address: location.street_address,
        location_sharing_enabled: location.location_sharing_enabled,
        gps_latitude: location.gps_latitude,
        gps_longitude: location.gps_longitude,
        price:
          form.price_type === "quote" ? null : Number(form.price),
        price_type: form.price_type,
        image_url: coverUrl || null,
        work_sample_urls: portfolioUrls,
      });

      setForm(initialForm);
      setLocation(emptyLocation);
      setCoverUrl("");
      setPortfolioUrls([]);
      setShowForm(false);
      setNotice(
        "Your service has been submitted for admin review. It will appear publicly only after approval."
      );
      await loadServices();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not publish service."
      );
    } finally {
      setBusy(false);
    }
  }

  async function toggleService(service: FixService) {
    setError("");
    setNotice("");

    try {
      await updateFixService(service.id, {
        is_active: !service.is_active,
      });

      setServices((previous) =>
        previous.map((item) =>
          item.id === service.id
            ? { ...item, is_active: !item.is_active }
            : item
        )
      );

      setNotice(
        service.is_active
          ? "Your listing is now hidden."
          : "Your listing is active again."
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not update listing."
      );
    }
  }

  return (
    <div className="professional-services-page">
      <div className="section-heading">
        <div>
          <span className="section-kicker">PROFESSIONAL WORKSPACE</span>
          <h1>My services</h1>
          <p className="auth-description">
            Publish and manage the services customers can discover.
          </p>
        </div>

        <button
          className="primary-action"
          type="button"
          onClick={() => setShowForm((current) => !current)}
        >
          <Plus size={17} />
          {showForm ? "Close form" : "Add service"}
        </button>
      </div>

      {error && <p className="auth-error" role="alert">{error}</p>}
      {notice && <p className="auth-success" role="status">{notice}</p>}

      {showForm && (
        <form
          className="booking-form-card auth-form"
          onSubmit={publish}
        >
          <h2>New service listing</h2>

          <label htmlFor="service-title">Service title</label>
          <input
            id="service-title"
            value={form.title}
            onChange={(e) =>
              setForm({ ...form, title: e.target.value })
            }
            required
            maxLength={140}
          />

          <label htmlFor="service-description">Description</label>
          <textarea
            id="service-description"
            value={form.description}
            onChange={(e) =>
              setForm({ ...form, description: e.target.value })
            }
            rows={4}
            required
          />

          <label htmlFor="service-category">Category</label>
          <select
            id="service-category"
            value={form.category}
            onChange={(e) =>
              setForm({ ...form, category: e.target.value })
            }
          >
            {[
              "Electrician", "Plumbing", "Mechanic", "Carpentry",
              "Welding", "Cleaning", "Painting", "Legal",
              "Catering", "Fashion", "Technology", "General services",
            ].map((category) => (
              <option key={category}>{category}</option>
            ))}
          </select>

          <NigeriaLocationFields
            value={location}
            onChange={setLocation}
          />

          <label htmlFor="service-price-type">Pricing method</label>
          <select
            id="service-price-type"
            value={form.price_type}
            onChange={(e) =>
              setForm({
                ...form,
                price_type: e.target.value as typeof form.price_type,
              })
            }
          >
            <option value="quote">Request a quote</option>
            <option value="fixed">Fixed price</option>
            <option value="hourly">Hourly price</option>
          </select>

          {form.price_type !== "quote" && (
            <>
              <label htmlFor="service-price">Price (₦)</label>
              <input
                id="service-price"
                type="number"
                min="0"
                value={form.price}
                onChange={(e) =>
                  setForm({ ...form, price: e.target.value })
                }
                required
              />
            </>
          )}

          <div className="upload-field">
            <strong>Service cover photo</strong>
            <p>Choose the main photo customers will see.</p>
            <input
              ref={coverRef}
              type="file"
              accept="image/*"
              hidden
              onChange={selectCover}
            />
            <button
              type="button"
              className="profile-photo-button"
              onClick={() => coverRef.current?.click()}
              disabled={uploading}
            >
              <ImagePlus size={16} /> Choose cover photo
            </button>
            {coverUrl && (
              <img
                className="listing-upload-preview"
                src={coverUrl}
                alt="Service cover preview"
              />
            )}
          </div>

          <div className="upload-field">
            <strong>Work samples (up to 8 photos)</strong>
            <p>Show customers examples of your previous work.</p>
            <input
              ref={portfolioRef}
              type="file"
              accept="image/*"
              multiple
              hidden
              onChange={selectPortfolio}
            />
            <button
              type="button"
              className="profile-photo-button"
              onClick={() => portfolioRef.current?.click()}
              disabled={uploading || portfolioUrls.length >= 8}
            >
              <ImagePlus size={16} /> Add work samples
            </button>

            <div className="listing-upload-gallery">
              {portfolioUrls.map((url) => (
                <div key={url}>
                  <img src={url} alt="Uploaded work sample" />
                  <button
                    type="button"
                    aria-label="Remove work sample"
                    onClick={() =>
                      setPortfolioUrls((current) =>
                        current.filter((item) => item !== url)
                      )
                    }
                  >
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {uploading && <p>Uploading your photos...</p>}

          <button
            className="auth-submit"
            type="submit"
            disabled={busy || uploading}
          >
            {busy ? "Submitting..." : "Submit for admin review"}
          </button>
        </form>
      )}

      {loading ? (
        <div className="marketplace-message">Loading your listings...</div>
      ) : services.length === 0 ? (
        <div className="marketplace-empty">
          <BriefcaseBusiness size={32} />
          <h3>You have no service listings</h3>
          <p>Create your first listing to start reaching customers.</p>
        </div>
      ) : (
        <div className="professional-service-list">
          {services.map((service) => (
            <article
              className="professional-service-item"
              key={service.id}
            >
              <div>
                <span
                  className={`booking-status ${
                    service.is_active
                      ? "status-accepted"
                      : "status-cancelled"
                  }`}
                >
                  {service.verification_status === "pending"
                    ? "Awaiting review"
                    : service.is_active
                      ? "Active"
                      : "Hidden"}
                </span>
                <h3>{service.title}</h3>
                <p>
                  {service.category} · {service.location}
                </p>
              </div>

              <div className="professional-service-actions">
                <Link to={`/naijafix/service/${service.id}`}>
                  <Eye size={16} /> View
                </Link>
                <button
                  type="button"
                  onClick={() => void toggleService(service)}
                >
                  {service.is_active
                    ? <EyeOff size={16} />
                    : <Eye size={16} />}
                  {service.is_active ? "Hide" : "Activate"}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
