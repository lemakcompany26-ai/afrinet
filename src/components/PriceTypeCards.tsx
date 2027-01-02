import { Clock3, Tag, MessageSquareText } from "lucide-react";

export type PriceType = "fixed" | "hourly" | "quote";

interface Props {
  value: PriceType;
  onChange: (value: PriceType) => void;
  disabled?: boolean;
}

const options = [
  {
    value: "fixed" as const,
    title: "Fixed price",
    description: "One agreed price for the service.",
    Icon: Tag,
    color: "green",
  },
  {
    value: "hourly" as const,
    title: "Hourly rate",
    description: "Charge according to working hours.",
    Icon: Clock3,
    color: "blue",
  },
  {
    value: "quote" as const,
    title: "Request a quote",
    description: "Discuss the price with the customer.",
    Icon: MessageSquareText,
    color: "violet",
  },
];

export default function PriceTypeCards({
  value,
  onChange,
  disabled = false,
}: Props) {
  return (
    <div className="afrinet-price-grid">
      {options.map(({ value: type, title, description, Icon, color }) => (
        <button
          type="button"
          key={type}
          disabled={disabled}
          aria-pressed={value === type}
          onClick={() => onChange(type)}
          className={`afrinet-price-card ${color} ${
            value === type ? "selected" : ""
          }`}
        >
          <Icon size={23} />
          <strong>{title}</strong>
          <small>{description}</small>
        </button>
      ))}
    </div>
  );
}
