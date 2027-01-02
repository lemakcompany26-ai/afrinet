import type { ReactNode } from "react";

interface Props {
  title: string;
  description?: string;
  icon: ReactNode;
  color?: "violet" | "blue" | "green" | "orange";
}

export default function FintechSectionHeading({
  title,
  description,
  icon,
  color = "violet",
}: Props) {
  return (
    <div className={`afrinet-fintech-section-heading ${color}`}>
      <span>{icon}</span>
      <div>
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
    </div>
  );
}
