import type { ReactNode } from "react";

interface Props {
  title: string;
  value: string;
  description?: string;
  icon: ReactNode;
  color?: "violet" | "blue" | "green" | "orange";
}

export default function FintechInfoCard({
  title,
  value,
  description,
  icon,
  color = "violet",
}: Props) {
  return (
    <article className={`afrinet-info-card ${color}`}>
      <span className="afrinet-info-card-icon">{icon}</span>
      <small>{title}</small>
      <strong>{value}</strong>
      {description && <p>{description}</p>}
    </article>
  );
}
