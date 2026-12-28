import { Link } from "react-router-dom";
import { MapPin, ArrowUpRight, BadgeCheck } from "lucide-react";
import type { FixService } from "../types/marketplace";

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
        : `₦${service.price.toLocaleString("en-NG")}${
            service.price_type === "hourly" ? " / hour" : ""
          }`;

  return (
    <Link to={`/naijafix/service/${service.id}`} className="fix-card">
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
        <p className="fix-provider-name">
          <BadgeCheck size={14} />
          {service.provider_name || "AFRINET professional"}
        </p>
        <p className="fix-location">
          <MapPin size={13} />
          {service.location || "Location not specified"}
        </p>
        <div className="fix-card-footer">
          <strong>{price}</strong>
          <span className="fix-card-arrow">
            <ArrowUpRight size={17} />
          </span>
        </div>
      </div>
    </Link>
  );
}
