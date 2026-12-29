import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BadgeCheck,
  MapPin,
  CalendarDays,
  Clock3,
  Images,
  ShieldCheck,
} from "lucide-react";
import { getFixService } from "../lib/marketplace";
import type { FixService } from "../types/marketplace";

export default function ServiceDetailsPage() {
  const { id } = useParams();
  const [service, setService] = useState<FixService | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedImage, setSelectedImage] = useState("");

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

        if (active) {
          setService(result);
          setSelectedImage(result?.image_url || "");
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load this professional."
          );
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
    return (
      <div className="marketplace-message">
        <div className="auth-spinner" />
        <p>Loading professional profile...</p>
      </div>
    );
  }

  if (error || !service) {
    return (
      <div className="marketplace-empty">
        <h2>Service unavailable</h2>
        <p>{error || "This listing is no longer available."}</p>
        <Link to="/naijafix" className="primary-action">
          Back to NaijaFix
        </Link>
      </div>
    );
  }

  const samples = service.work_sample_urls ?? [];
  const gallery = [
    ...(service.image_url ? [service.image_url] : []),
    ...samples.filter((url) => url && url !== service.image_url),
  ];

  const price =
    service.price_type === "quote"
      ? "Request a quote"
      : service.price == null || Number(service.price) === 0
        ? "Contact for price"
        : `₦${Number(service.price).toLocaleString("en-NG")}${
            service.price_type === "hourly" ? " / hour" : ""
          }`;

  const available = service.availability_status !== "offline";

  return (
    <main className="service-details-page fix-professional-details">
      <Link to="/naijafix" className="back-link">
        <ArrowLeft size={17} /> Back to NaijaFix
      </Link>

      <div className="fix-profile-heading">
        <div className="fix-profile-person">
          {service.provider_avatar ? (
            <img
              src={service.provider_avatar}
              alt={service.provider_name || "Professional"}
            />
          ) : (
            <span className="fix-profile-avatar-fallback">
              {(service.provider_name || "A").slice(0, 1).toUpperCase()}
            </span>
          )}

          <div>
            <span className="section-kicker">PROFESSIONAL PROFILE</span>
            <h1>{service.provider_name || "AFRINET professional"}</h1>
            <p>
              <BadgeCheck size={14} />
              Admin-reviewed service listing
            </p>
          </div>
        </div>

        <span
          className={`fix-profile-status ${
            available ? "is-available" : "is-offline"
          }`}
        >
          <span />
          {service.availability_status === "busy"
            ? "Currently busy"
            : available
              ? "Available"
              : "Offline"}
        </span>
      </div>

      <div className="fix-details-layout">
        <section className="fix-details-main">
          <div className="fix-details-cover">
            {selectedImage ? (
              <img src={selectedImage} alt={service.title} />
            ) : (
              <div className="fix-image-placeholder">
                <span>{service.category.slice(0, 1).toUpperCase()}</span>
              </div>
            )}
          </div>

          {gallery.length > 1 && (
            <div className="fix-details-gallery">
              {gallery.map((image, index) => (
                <button
                  key={`${image}-${index}`}
                  type="button"
                  className={selectedImage === image ? "selected" : ""}
                  onClick={() => setSelectedImage(image)}
                  aria-label={`View work sample ${index + 1}`}
                >
                  <img src={image} alt={`Professional work ${index + 1}`} />
                </button>
              ))}
            </div>
          )}

          <section className="fix-details-description">
            <span className="fix-category">{service.category}</span>
            <h2>{service.title}</h2>
            <p>{service.description}</p>
          </section>

          <section className="fix-work-section">
            <div className="section-heading">
              <div>
                <span className="section-kicker">PORTFOLIO</span>
                <h2>Work samples</h2>
              </div>
              <span className="fix-work-count">
                <Images size={15} /> {samples.length} photos
              </span>
            </div>

            {samples.length > 0 ? (
              <div className="fix-work-gallery">
                {samples.map((image, index) => (
                  <button
                    type="button"
                    key={`${image}-${index}`}
                    onClick={() => setSelectedImage(image)}
                  >
                    <img
                      src={image}
                      alt={`${service.title} work sample ${index + 1}`}
                      loading="lazy"
                    />
                  </button>
                ))}
              </div>
            ) : (
              <div className="fix-no-samples">
                This professional has not added portfolio photos yet.
              </div>
            )}
          </section>
        </section>

        <aside className="fix-hire-panel">
          <span className="section-kicker">SERVICE DETAILS</span>
          <h2>{price}</h2>

          <div className="fix-detail-meta">
            <span><MapPin size={16} /> Service location</span>
            <strong>{service.location || "Location not specified"}</strong>
          </div>

          <div className="fix-detail-meta">
            <span><Clock3 size={16} /> Availability</span>
            <strong>
              {service.availability_status === "busy"
                ? "Busy"
                : available
                  ? "Available"
                  : "Offline"}
            </strong>
          </div>

          <div className="fix-detail-meta">
            <span><Images size={16} /> Portfolio</span>
            <strong>{samples.length} work samples</strong>
          </div>

          <div className="fix-reviewed-note">
            <ShieldCheck size={18} />
            <span>
              This service listing has passed AFRINET's listing review.
            </span>
          </div>

          <Link
            to={`/naijafix/service/${service.id}/book`}
            className="primary-action full-width"
          >
            <CalendarDays size={17} /> Hire now
          </Link>

          <p className="booking-disclaimer">
            Send a booking request with your preferred date, time and job
            description. The professional must accept before the booking is
            confirmed.
          </p>
        </aside>
      </div>
    </main>
  );
}
