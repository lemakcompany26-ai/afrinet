
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowUpRight,
  BadgeCheck,
  BriefcaseBusiness,
  CalendarDays,
  MapPin,
  MessageCircle,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { getPublicProfile, getOrCreateConversation } from "../lib/social";
import { getFixServices } from "../lib/marketplace";
import { OnlineAvatar, useOnlineUsers } from "../components/OnlinePresenceProvider";
import { useAuth } from "../context/AuthContext";
import type { UserProfile } from "../types/social";
import type { FixService } from "../types/marketplace";

export default function ProfessionalProfilePage() {
  const { professionalId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isOnline } = useOnlineUsers();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [services, setServices] = useState<FixService[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState("");

  useEffect(() => {
    let active = true;

    async function load() {
      if (!professionalId) {
        setError("Professional profile not found.");
        setLoading(false);
        return;
      }

      setLoading(true);
      setError("");

      try {
        const [person, listings] = await Promise.all([
          getPublicProfile(professionalId),
          getFixServices("", "All services"),
        ]);

        if (!active) return;

        setProfile(person);
        setServices(
          listings.filter((service) => service.provider_id === professionalId)
        );

        if (!person) setError("This professional profile is unavailable.");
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
  }, [professionalId]);

  const portfolio = useMemo(() => {
    const urls = services.flatMap((service) => [
      ...(service.image_url ? [service.image_url] : []),
      ...(service.work_sample_urls ?? []),
    ]);

    return [...new Set(urls.filter(Boolean))];
  }, [services]);

  async function openChat() {
    if (!professionalId) return;

    if (!user) {
      navigate("/login");
      return;
    }

    if (user.id === professionalId) {
      setChatError("This is your own professional profile.");
      return;
    }

    setChatLoading(true);
    setChatError("");

    try {
      const conversation = await getOrCreateConversation(
        professionalId,
        "naijafix_professional",
        professionalId
      );

      navigate(`/messages/${conversation.id}`);
    } catch (err) {
      setChatError(
        err instanceof Error ? err.message : "Could not open this conversation."
      );
    } finally {
      setChatLoading(false);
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

  if (error || !profile) {
    return (
      <main className="marketplace-empty">
        <h2>Professional unavailable</h2>
        <p>{error || "This profile could not be found."}</p>
        <Link to="/naijafix" className="primary-action">
          Back to NaijaFix
        </Link>
      </main>
    );
  }

  const online = isOnline(profile.id);
  const isOwnProfile = user?.id === profile.id;

  return (
    <main className="service-details-page naijafix-professional-page">
      <Link to="/naijafix" className="back-link">
        <ArrowLeft size={17} /> Back to NaijaFix
      </Link>

      <section className="professional-profile-hero">
        <div className="professional-profile-identity">
          <OnlineAvatar
            userId={profile.id}
            avatarUrl={profile.avatar_url}
            displayName={profile.display_name}
            size={104}
          />

          <div className="professional-profile-name">
            <span className="section-kicker">NAIJAFIX PROFESSIONAL</span>
            <h1>{profile.display_name || "AFRINET professional"}</h1>
            {profile.username && <p>@{profile.username}</p>}

            <div className="professional-profile-status">
              <span className={online ? "online" : "offline"} />
              {online ? "Online on AFRINET" : "Currently offline"}
              <BadgeCheck size={15} />
              <span>Profile</span>
            </div>
          </div>
        </div>

        <div className="professional-profile-actions">
          {!isOwnProfile && (
            <button
              type="button"
              className="primary-action"
              onClick={openChat}
              disabled={chatLoading}
            >
              <MessageCircle size={17} />
              {chatLoading ? "Opening chat..." : "Message professional"}
            </button>
          )}
          <Link to="/professional/services" className="secondary-action">
            Manage my services
          </Link>
        </div>
      </section>

      {chatError && (
        <p className="fix-location-error" role="alert">{chatError}</p>
      )}

      <div className="professional-profile-layout">
        <aside className="professional-profile-sidebar">
          <section className="professional-info-panel">
            <span className="section-kicker">ABOUT</span>
            <h2>Professional information</h2>

            <p className="professional-bio">
              {profile.bio || "This professional has not added a biography yet."}
            </p>

            <div className="professional-info-row">
              <MapPin size={17} />
              <span>{profile.location || "Location not provided"}</span>
            </div>

            <div className="professional-info-row">
              <BriefcaseBusiness size={17} />
              <span>{services.length} approved service listings</span>
            </div>

            <div className="professional-info-row">
              <ShieldCheck size={17} />
              <span>Listings reviewed before publication</span>
            </div>
          </section>

          <section className="professional-contact-panel">
            <h3>Ready to hire?</h3>
            <p>Choose a service below to view its details and send a booking request.</p>
            {!isOwnProfile && (
              <button
                type="button"
                className="primary-action full-width"
                onClick={openChat}
                disabled={chatLoading}
              >
                <MessageCircle size={16} />
                Chat with professional
              </button>
            )}
          </section>
        </aside>

        <div className="professional-profile-content">
          <section className="professional-services-section">
            <div className="section-heading">
              <div>
                <span className="section-kicker">AVAILABLE SERVICES</span>
                <h2>Services by {profile.display_name}</h2>
              </div>
              <span className="fix-work-count">
                {services.length} services
              </span>
            </div>

            {services.length === 0 ? (
              <div className="marketplace-empty">
                <UserRound size={30} />
                <h3>No approved services yet</h3>
                <p>Approved services from this professional will appear here.</p>
              </div>
            ) : (
              <div className="fix-grid">
                {services.map((service) => {
                  const price =
                    service.price_type === "quote"
                      ? "Request a quote"
                      : service.price == null
                        ? "Contact for price"
                        : `₦${Number(service.price).toLocaleString("en-NG")}${
                            service.price_type === "hourly" ? " / hour" : ""
                          }`;

                  return (
                    <article className="fix-card" key={service.id}>
                      <Link
                        to={`/naijafix/service/${service.id}`}
                        className="fix-card-main-link"
                      >
                        <div className="fix-card-image">
                          {service.image_url ? (
                            <img
                              src={service.image_url}
                              alt={service.title}
                              loading="lazy"
                            />
                          ) : (
                            <div className="fix-image-placeholder">
                              <span>{service.category.slice(0, 1)}</span>
                            </div>
                          )}
                          <span className="fix-category">{service.category}</span>
                        </div>
                        <div className="fix-card-content">
                          <h3>{service.title}</h3>
                          <p className="fix-location">
                            <MapPin size={13} />
                            {service.location || profile.location || "Nigeria"}
                          </p>
                        </div>
                      </Link>

                      <div className="fix-card-footer">
                        <strong>{price}</strong>
                        <Link
                          to={`/naijafix/service/${service.id}`}
                          className="fix-card-hire"
                        >
                          View service <ArrowUpRight size={15} />
                        </Link>
                      </div>

                      <Link
                        to={`/naijafix/service/${service.id}/book`}
                        className="professional-hire-link"
                      >
                        <CalendarDays size={15} /> Hire now
                      </Link>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          <section className="professional-portfolio-section">
            <div className="section-heading">
              <div>
                <span className="section-kicker">WORK GALLERY</span>
                <h2>Portfolio and work samples</h2>
              </div>
              <span className="fix-work-count">{portfolio.length} photos</span>
            </div>

            {portfolio.length ? (
              <div className="professional-portfolio-grid">
                {portfolio.map((url, index) => (
                  <a
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    key={`${url}-${index}`}
                  >
                    <img
                      src={url}
                      alt={`${profile.display_name} work sample ${index + 1}`}
                      loading="lazy"
                    />
                  </a>
                ))}
              </div>
            ) : (
              <div className="fix-no-samples">
                This professional has not uploaded work samples yet.
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
