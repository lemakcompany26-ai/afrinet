import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";

interface Props {
  title: string;
  description: string;
  icon: ReactNode;
  color?: "violet" | "blue" | "green" | "orange";
  onClick: () => void;
}

export default function FintechActionCard({
  title,
  description,
  icon,
  color = "violet",
  onClick,
}: Props) {
  return (
    <button
      type="button"
      className={`afrinet-action-card ${color}`}
      onClick={onClick}
    >
      <span className="afrinet-action-card-icon">{icon}</span>
      <strong>{title}</strong>
      <small>{description}</small>
      <span className="afrinet-action-card-arrow">
        <ArrowRight size={17} />
      </span>
    </button>
  );
}
