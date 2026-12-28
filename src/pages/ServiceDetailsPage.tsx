import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BadgeCheck,
  MapPin,
  CalendarDays,
} from "lucide-react";
import { getFixService } from "../lib/marketplace";
import type { FixService } from "../types/marketplace";

export default function ServiceDetailsPage() {
  const { id } = useParams();
  const [service, setService] = useState<FixService | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function load() {
      if (!id) {
        setError("Service not found.");
        setLoading(false);
        return;
      }

      try {
        const result = await getFixService(id);
        if (active) setService(result);
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : "Unable to load service.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return <div className="marketplace-message">Loading service...</div>;
  }

  if (error || !service) {
    return (
      <div className="marketplace-empty">
        <h2>Service unavailable</h2>
        <p>{error || "This listing may have been removed or deactivated."}</p>
        <Link to="/naijafix" className="primary-action">Back to NaijaFix</Link>
      </div>
    );
  }

  const price =
    service.price_type === "quote"
      ? "Request a quote"
      : service.price == null
        ? "Contact for price"
        : `₦${service.price.toLocaleString("en-NG")}${
            service.price_type === "hourly" ? " / hour" : ""
          }`;

  return (
    <div className="service-details-page">
      <Link to="/naijafix" className="back-link">
        <ArrowLeft size={17} /> Back to NaijaFix
      </Link>

      <div className="service-details-grid">
        <div>
          <div className="service-details-image">
            {service.image_url ? (
              <img src={service.image_url} alt={service.title} />
            ) : (
              <div className="fix-image-placeholder">
                <span>{service.category.slice(0, 1).toUpperCase()}</span>
              </div>
            )}
          </div>

          <section className="details-description">
            <span className="section-kicker">ABOUT THIS SERVICE</span>
            <h1>{service.title}</h1>
            <p>{service.description}</p>
          </section>
        </div>

        <aside className="service-booking-panel">
          <span className="fix-category">{service.category}</span>
          <h2>{price}</h2>
          <p className="fix-location">
            <MapPin size={15} /> {service.location}
          </p>

          <div className="provider-summary">
            <span className="provider-avatar">
              {(service.provider_name || "P").slice(0, 1).toUpperCase()}
            </span>
            <div>
              <strong>{service.provider_name || "AFRINET professional"}</strong>
              <span><BadgeCheck size={13} /> Service provider</span>
            </div>
          </div>

          <Link
            to={`/naijafix/book/${service.id}`}
            className="primary-action full-width"
          >
            <CalendarDays size={17} /> Request a booking
          </Link>

          <p className="booking-disclaimer">
            Your booking request is sent to the professional for confirmation.
            No payment is taken by this request.
          </p>
        </aside>
      </div>
    </div>
  );
}
