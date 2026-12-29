import { Link } from "react-router-dom";
import {
  MapPin,
  ArrowUpRight,
  BadgeCheck,
  MessageCircle,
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

  return (
    <article className="fix-card">
      <Link
        to={`/naijafix/service/${service.id}`}
        className="fix-card-main-link"
      >
        <div className="fix-card-image">
          {service.image_url ? (
            <img src={service.image_url} alt={service.title} loading="lazy" />
          ) : (
            <div className="fix-image-placeholder">
              <span>{service.category.slice(0, 1).toUpperCase()}</span>
            </div>
          )}
          <span className="fix-category">{service.category}</span>
        </div>

        <div className="fix-card-content">
          <h3>{service.title}</h3>

          <div className="fix-provider-row">
            <OnlineAvatar
              userId={service.provider_id}
              avatarUrl={service.provider_avatar}
              name={service.provider_name}
              size={34}
            />
            <div className="fix-provider-identity">
              <strong>
                {service.provider_name || "AFRINET professional"}
                <BadgeCheck size={13} />
              </strong>
              <span>Professional</span>
            </div>
          </div>

          <p className="fix-location">
            <MapPin size={13} />
            {service.location || "Location not specified"}
          </p>
        </div>
      </Link>

      <div className="fix-card-footer">
        <strong>{price}</strong>
        <Link
          to={`/naijafix/service/${service.id}`}
          className="fix-card-hire"
        >
          <MessageCircle size={14} /> Message / Hire
          <ArrowUpRight size={15} />
        </Link>
      </div>
    </article>
  );
}
