import { MapPin, ShieldCheck, Eye, EyeOff } from "lucide-react";

interface Props {
  enabled: boolean;
  onChange: (enabled: boolean) => void;
  hasCoordinates: boolean;
}

export default function LocationPrivacyCard({
  enabled,
  onChange,
  hasCoordinates,
}: Props) {
  return (
    <section className="afrinet-location-privacy">
      <div className="afrinet-location-privacy-icon">
        <MapPin size={23} />
      </div>

      <div className="afrinet-location-privacy-copy">
        <strong>Location discovery</strong>
        <p>
          Let customers discover your services or store using
          your approximate location.
        </p>

        <small>
          <ShieldCheck size={14} />
          Your precise street address is not automatically
          displayed as a public location.
        </small>
      </div>

      <button
        type="button"
        className={`afrinet-location-toggle ${
          enabled ? "enabled" : ""
        }`}
        onClick={() => onChange(!enabled)}
        aria-pressed={enabled}
      >
        {enabled ? <Eye size={17} /> : <EyeOff size={17} />}
        {enabled ? "Enabled" : "Disabled"}
      </button>

      {enabled && !hasCoordinates && (
        <p className="afrinet-location-warning">
          Enable GPS and save your coordinates to activate
          distance-based discovery.
        </p>
      )}
    </section>
  );
}
