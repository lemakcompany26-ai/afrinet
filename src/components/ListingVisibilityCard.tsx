import { Eye, EyeOff } from "lucide-react";

interface Props {
  active: boolean;
  title: string;
  description?: string;
  disabled?: boolean;
  onChange: (active: boolean) => void;
}

export default function ListingVisibilityCard({
  active,
  title,
  description,
  disabled = false,
  onChange,
}: Props) {
  return (
    <button
      type="button"
      className={`afrinet-listing-visibility ${active ? "visible" : "hidden"}`}
      disabled={disabled}
      aria-pressed={active}
      onClick={() => onChange(!active)}
    >
      <span className="afrinet-listing-visibility-icon">
        {active ? <Eye size={19} /> : <EyeOff size={19} />}
      </span>

      <span>
        <strong>{title}</strong>
        <small>
          {description ??
            (active
              ? "Your listing is enabled."
              : "Your listing is hidden.")}
        </small>
      </span>

      <span className="afrinet-listing-visibility-state">
        {active ? "Visible" : "Hidden"}
      </span>
    </button>
  );
}
