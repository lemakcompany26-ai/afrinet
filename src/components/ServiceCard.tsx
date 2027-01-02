import { Link } from "react-router-dom";
import {
  MapPin,
  ArrowUpRight,
  BadgeCheck,
  MessageCircle,
  Star,
} from "lucide-react";

import type { FixService } from "../types/marketplace";
import { OnlineAvatar } from "./OnlinePresenceProvider";

export default function ServiceCard({
  service,
}: {
  service: FixService;
}) {
  const price =
    service.price_type === "quote"
      ? "Request a quote"
      : service.price == null
        ? "Contact for price"
        : `₦${Number(service.price).toLocaleString("en-NG")}${
            service.price_type === "hourly" ? " / hour" : ""
          }`;

  const rating = Number(service.rating_average ?? 0);
  const ratingCount = Number(service.rating_count ?? 0);

  return (
    <article className="fix-card">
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
              <span>{service.category.slice(0, 1).toUpperCase()}</span>
            </div>
          )}

          <span className="fix-category">{service.category}</span>
        </div>

        <div className="fix-card-content">
          <h3>{service.title}</h3>

          <p className="fix-location">
            <MapPin size={13} />
            {service.location || "Location not specified"}
          </p>

          <div className="fix-card-rating">
            <Star size={14} fill="currentColor" />
            <strong>
              {ratingCount > 0 ? rating.toFixed(1) : "New"}
            </strong>
            <span>
              {ratingCount > 0
                ? `${ratingCount} review${ratingCount === 1 ? "" : "s"}`
                : "No ratings yet"}
            </span>
          </div>
        </div>
      </Link>

      <Link
        to={`/naijafix/professional/${service.provider_id}`}
        className="fix-provider-profile-link"
      >
        <OnlineAvatar
          userId={service.provider_id}
          avatarUrl={service.provider_avatar}
          displayName={service.provider_name}
          size={36}
        />

        <span className="fix-provider-identity">
          <strong>
            {service.provider_name || "AFRINET professional"}
            <BadgeCheck size={13} />
          </strong>
          <span>View professional profile</span>
        </span>

        <ArrowUpRight size={15} />
      </Link>

      <div className="fix-card-footer">
        <strong>{price}</strong>

        <Link
          to={`/naijafix/service/${service.id}`}
          className="fix-card-hire"
        >
          <MessageCircle size={14} />
          View service
          <ArrowUpRight size={15} />
        </Link>
      </div>
    </article>
  );
}
