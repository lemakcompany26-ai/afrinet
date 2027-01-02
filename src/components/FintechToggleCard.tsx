interface Props {
  title: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}

export default function FintechToggleCard({
  title,
  description,
  checked,
  onChange,
  disabled = false,
}: Props) {
  return (
    <button
      type="button"
      className={`afrinet-toggle-card ${checked ? "enabled" : ""}`}
      aria-pressed={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
    >
      <span className="afrinet-toggle-card-copy">
        <strong>{title}</strong>
        <small>{description}</small>
      </span>

      <span className={`afrinet-switch ${checked ? "on" : ""}`}>
        <span />
      </span>
    </button>
  );
}
