import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Plus, BriefcaseBusiness, Eye, EyeOff } from "lucide-react";
import {
  createFixService,
  getMyProfessionalServices,
  updateFixService,
} from "../lib/marketplace";
import type { FixService } from "../types/marketplace";

const initialForm = {
  title: "",
  description: "",
  category: "General services",
  location: "",
  price: "",
  price_type: "quote" as "fixed" | "hourly" | "quote",
  image_url: "",
};

export default function ProfessionalServicesPage() {
  const [services, setServices] = useState<FixService[]>([]);
  const [form, setForm] = useState(initialForm);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function loadServices() {
    setLoading(true);
    try {
      setServices(await getMyProfessionalServices());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load services.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadServices();
  }, []);

  async function publish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");

    if (form.price_type !== "quote" && (!form.price || Number(form.price) < 0)) {
      setError("Enter a valid service price.");
      return;
    }

    setBusy(true);

    try {
      await createFixService({
        title: form.title.trim(),
        description: form.description.trim(),
        category: form.category.trim(),
        location: form.location.trim(),
        price: form.price_type === "quote" ? null : Number(form.price),
        price_type: form.price_type,
        image_url: form.image_url.trim() || null,
        provider_name: undefined,
        provider_avatar: null,
      });

      setForm(initialForm);
      setShowForm(false);
      setNotice("Your service listing has been published.");
      await loadServices();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not publish service.");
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
      setError(err instanceof Error ? err.message : "Could not update listing.");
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
          onClick={() => setShowForm((current) => !current)}
        >
          <Plus size={17} />
          {showForm ? "Close form" : "Add service"}
        </button>
      </div>

      {error && <p className="auth-error" role="alert">{error}</p>}
      {notice && <p className="auth-success" role="status">{notice}</p>}

      {showForm && (
        <form className="booking-form-card auth-form" onSubmit={publish}>
          <h2>New service listing</h2>

          <label htmlFor="service-title">Service title</label>
          <input
            id="service-title"
            value={form.title}
            onChange={(event) =>
              setForm({ ...form, title: event.target.value })
            }
            placeholder="e.g. Residential electrical repairs"
            required
          />

          <label htmlFor="service-description">Description</label>
          <textarea
            id="service-description"
            value={form.description}
            onChange={(event) =>
              setForm({ ...form, description: event.target.value })
            }
            rows={4}
            placeholder="Describe your experience and service..."
            required
          />

          <label htmlFor="service-category">Category</label>
          <select
            id="service-category"
            value={form.category}
            onChange={(event) =>
              setForm({ ...form, category: event.target.value })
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

          <label htmlFor="service-location">Service location</label>
          <input
            id="service-location"
            value={form.location}
            onChange={(event) =>
              setForm({ ...form, location: event.target.value })
            }
            placeholder="City, state"
            required
          />

          <label htmlFor="service-price-type">Pricing method</label>
          <select
            id="service-price-type"
            value={form.price_type}
            onChange={(event) =>
              setForm({
                ...form,
                price_type: event.target.value as typeof form.price_type,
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
                onChange={(event) =>
                  setForm({ ...form, price: event.target.value })
                }
                required
              />
            </>
          )}

          <label htmlFor="service-image">Image URL (optional)</label>
          <input
            id="service-image"
            type="url"
            value={form.image_url}
            onChange={(event) =>
              setForm({ ...form, image_url: event.target.value })
            }
            placeholder="https://..."
          />

          <button className="auth-submit" type="submit" disabled={busy}>
            {busy ? "Publishing..." : "Publish service"}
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
            <article className="professional-service-item" key={service.id}>
              <div>
                <span className={`booking-status ${service.is_active ? "status-accepted" : "status-cancelled"}`}>
                  {service.is_active ? "Active" : "Hidden"}
                </span>
                <h3>{service.title}</h3>
                <p>{service.category} · {service.location}</p>
              </div>

              <div className="professional-service-actions">
                <Link to={`/naijafix/service/${service.id}`}>
                  <Eye size={16} /> View
                </Link>
                <button onClick={() => void toggleService(service)}>
                  {service.is_active ? <EyeOff size={16} /> : <Eye size={16} />}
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
