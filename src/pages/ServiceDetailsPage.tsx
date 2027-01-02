import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BadgeCheck,
  MapPin,
  CalendarDays,
  Clock3,
  Images,
  ShieldCheck,
  Star,
  MessageCircle,
  UserRound,
  BriefcaseBusiness,
} from "lucide-react";

import {
  getFixReviews,
  getFixService,
  getProfessionalHours,
} from "../lib/marketplace";

import { getOrCreateConversation } from "../lib/social";
import { useAuth } from "../context/AuthContext";

import type {
  FixProfessionalHours,
  FixReview,
  FixService,
} from "../types/marketplace";

function money(value: number) {
  return `₦${Number(value || 0).toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function dayName(day: number) {
  return [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ][day];
}

function timeLabel(value: string) {
  const [hourString, minuteString] = value.split(":");
  const hour = Number(hourString);
  const minute = Number(minuteString);

  if (!Number.isFinite(hour) || !Number.isFinite(minute)) {
    return value;
  }

  const date = new Date();
  date.setHours(hour, minute, 0, 0);

  return date.toLocaleTimeString("en-NG", {
    hour: "numeric",
    minute: "2-digit",
  });
}

function Stars({ rating }: { rating: number }) {
  return (
    <span className="fix-detail-stars" aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          key={index}
          size={15}
          fill={index < Math.round(rating) ? "currentColor" : "none"}
        />
      ))}
    </span>
  );
}

export default function ServiceDetailsPage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [service, setService] = useState<FixService | null>(null);
  const [reviews, setReviews] = useState<FixReview[]>([]);
  const [hours, setHours] = useState<FixProfessionalHours[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedImage, setSelectedImage] = useState("");

  const [chatBusy, setChatBusy] = useState(false);
  const [chatError, setChatError] = useState("");

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError("");

      try {
        const result = await getFixService(id);

        if (!result) {
          throw new Error("This service listing is no longer available.");
        }

        const [reviewRows, scheduleRows] = await Promise.all([
          getFixReviews(result.provider_id),
          getProfessionalHours(result.provider_id),
        ]);

        if (!active) return;

        setService(result);
        setSelectedImage(result.image_url || "");
        setReviews(reviewRows);
        setHours(scheduleRows);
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

    if (id) void load();

    return () => {
      active = false;
    };
  }, [id]);

  async function openChat() {
    if (!service || chatBusy) return;

    if (!user) {
      navigate("/login");
      return;
    }

    if (user.id === service.provider_id) {
      setChatError("This is your own service listing.");
      return;
    }

    setChatBusy(true);
    setChatError("");

    try {
      const conversation = await getOrCreateConversation(
        service.provider_id,
        "naijafix_service",
        service.id
      );

      navigate(`/messages/${conversation.id}`);
    } catch (err) {
      setChatError(
        err instanceof Error
          ? err.message
          : "Could not open this conversation."
      );
    } finally {
      setChatBusy(false);
    }
  }

  if (loading) {
    return (
      <main className="marketplace-message">
        <div className="auth-spinner" />
        <p>Loading professional profile...</p>
      </main>
    );
  }

  if (error || !service) {
    return (
      <main className="marketplace-empty">
        <h2>Service unavailable</h2>
        <p>{error || "This listing is no longer available."}</p>
        <Link to="/naijafix" className="primary-action">
          Back to NaijaFix
        </Link>
      </main>
    );
  }

  const samples = service.work_sample_urls ?? [];

  const gallery = [
    ...(service.image_url ? [service.image_url] : []),
    ...samples.filter((url) => url && url !== service.image_url),
  ];

  const rating = Number(service.rating_average ?? 0);
  const ratingCount = Number(service.rating_count ?? 0);

  const price =
    service.price_type === "quote"
      ? "Request a quote"
      : service.price == null || Number(service.price) === 0
        ? "Contact for price"
        : service.price_type === "hourly"
          ? `${money(Number(service.price))} / hour`
          : money(Number(service.price));

  const available = service.availability_status !== "offline";

  return (
    <main className="service-details-page fix-professional-details">
      <style>{`
        .fix-detail-stars {
          display: inline-flex;
          align-items: center;
          gap: 3px;
          color: #f8c85a;
        }
        .fix-detail-rating-card {
          display: flex;
          align-items: center;
          gap: 13px;
          padding: 15px;
          border: 1px solid #62487d;
          border-radius: 15px;
          background: linear-gradient(120deg,#2b2039,#171020);
          margin: 16px 0;
        }
        .fix-detail-rating-score {
          color: #fff;
          font-size: 29px;
          font-weight: 950;
        }
        .fix-detail-rating-info {
          display: grid;
          gap: 5px;
        }
        .fix-detail-rating-info small {
          color: #aa9bb9;
          font-size: 10px;
        }
        .fix-detail-hours {
          display: grid;
          gap: 8px;
          margin-top: 10px;
        }
        .fix-detail-hours-row {
          display: flex;
          justify-content: space-between;
          gap: 10px;
          padding: 9px 10px;
          border-radius: 9px;
          background: #21172f;
          color: #cbbfda;
          font-size: 10px;
        }
        .fix-detail-hours-row strong {
          color: #e4d8f2;
        }
        .fix-detail-hours-row.closed strong {
          color: #e5a7b8;
        }
        .fix-detail-review-list {
          display: grid;
          gap: 10px;
        }
        .fix-detail-review {
          padding: 13px;
          border: 1px solid #49365d;
          border-radius: 13px;
          background: #171020;
        }
        .fix-detail-review-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
        }
        .fix-detail-review-top strong {
          color: #f2eafa;
          font-size: 11px;
        }
        .fix-detail-review p {
          color: #bfb1ce;
          font-size: 11px;
          line-height: 1.55;
          margin: 9px 0 0;
        }
        .fix-detail-review small {
          color: #8f819e;
          font-size: 9px;
        }
        .fix-detail-no-reviews {
          padding: 18px;
          border: 1px dashed #62487d;
          border-radius: 13px;
          color: #a99ab9;
          font-size: 11px;
          line-height: 1.5;
          text-align: center;
        }
        .fix-detail-duration {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          padding: 11px 0;
          border-bottom: 1px solid #49365d;
          color: #bfb1ce;
          font-size: 11px;
        }
        .fix-detail-duration strong {
          color: #e4d8f2;
        }
        .fix-detail-chat {
          width: 100%;
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 8px;
          min-height: 44px;
          margin-top: 9px;
          border: 1px solid #7956a1;
          border-radius: 12px;
          background: #302044;
          color: #f3eaff;
          font-size: 11px;
          font-weight: 900;
        }
        .fix-detail-chat:disabled {
          opacity: .6;
        }
        .fix-detail-chat-error {
          color: #ffc1d0;
          font-size: 10px;
          margin: 8px 0;
        }
        .fix-detail-verified {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: #c5eaa2;
          font-size: 10px;
          font-weight: 850;
        }
        .fix-detail-verified svg {
          color: #c4f66a;
        }
        @media(max-width:700px) {
          .fix-detail-hours-row { font-size: 9px; }
        }
      `}</style>

      <Link to="/naijafix" className="back-link">
        <ArrowLeft size={17} />
        Back to NaijaFix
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
            <span className="fix-detail-verified">
              <ShieldCheck size={13} />
              Verified listing
            </span>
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

      <div className="fix-detail-rating-card">
        <div className="fix-detail-rating-score">
          {ratingCount ? rating.toFixed(1) : "New"}
        </div>
        <div className="fix-detail-rating-info">
          <Stars rating={rating} />
          <small>
            {ratingCount
              ? `${ratingCount} verified booking review(s)`
              : "This professional has not received a rating yet."}
          </small>
        </div>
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
                  <img
                    src={image}
                    alt={`Professional work ${index + 1}`}
                  />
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
                <Images size={15} />
                {samples.length} photos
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

          <section className="fix-work-section">
            <div className="section-heading">
              <div>
                <span className="section-kicker">CUSTOMER FEEDBACK</span>
                <h2>Ratings and reviews</h2>
              </div>
              <span className="fix-work-count">
                <Star size={14} />
                {ratingCount}
              </span>
            </div>

            {reviews.length ? (
              <div className="fix-detail-review-list">
                {reviews.slice(0, 8).map((review) => (
                  <article className="fix-detail-review" key={review.id}>
                    <div className="fix-detail-review-top">
                      <strong>
                        {review.reviewer_name || "AFRINET customer"}
                      </strong>
                      <Stars rating={review.rating} />
                    </div>
                    {review.comment && <p>{review.comment}</p>}
                    <small>
                      {new Date(review.created_at).toLocaleDateString("en-NG", {
                        dateStyle: "medium",
                      })}
                    </small>
                  </article>
                ))}
              </div>
            ) : (
              <div className="fix-detail-no-reviews">
                No reviews yet. Customers can rate this professional after a
                completed booking.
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

          <div className="fix-detail-duration">
            <span>Work duration range</span>
            <strong>
              {service.minimum_duration_hours ?? 1}–{service.maximum_duration_hours ?? 24} hours
            </strong>
          </div>

          <div className="fix-detail-meta">
            <span><Images size={16} /> Portfolio</span>
            <strong>{samples.length} work samples</strong>
          </div>

          <section style={{ marginTop: 17 }}>
            <span className="section-kicker">WEEKLY WORKING HOURS</span>

            {hours.length ? (
              <div className="fix-detail-hours">
                {hours
                  .sort((a, b) => a.weekday - b.weekday)
                  .map((item) => (
                    <div
                      className={`fix-detail-hours-row ${
                        item.is_available ? "" : "closed"
                      }`}
                      key={item.weekday}
                    >
                      <span>{dayName(item.weekday)}</span>
                      <strong>
                        {item.is_available
                          ? `${timeLabel(item.opens_at)} – ${timeLabel(item.closes_at)}`
                          : "Closed"}
                      </strong>
                    </div>
                  ))}
              </div>
            ) : (
              <p className="booking-disclaimer">
                Working hours have not been published. The professional will
                confirm availability after receiving your request.
              </p>
            )}
          </section>

          <div className="fix-reviewed-note">
            <ShieldCheck size={18} />
            <span>
              Your booking payment is held in AFRINET escrow until you confirm
              the service has been completed.
            </span>
          </div>

          <Link
            to={`/naijafix/service/${service.id}/book`}
            className="primary-action full-width"
          >
            <CalendarDays size={17} />
            Book this professional
          </Link>

          {user?.id !== service.provider_id && (
            <button
              type="button"
              className="fix-detail-chat"
              onClick={() => void openChat()}
              disabled={chatBusy}
            >
              <MessageCircle size={16} />
              {chatBusy ? "Opening chat..." : "Chat with professional"}
            </button>
          )}

          {chatError && (
            <p className="fix-detail-chat-error" role="alert">
              {chatError}
            </p>
          )}

          <p className="booking-disclaimer">
            Choose your appointment date, arrival time and work duration.
            The professional must accept your request before payment.
          </p>
        </aside>
      </div>
    </main>
  );
}
