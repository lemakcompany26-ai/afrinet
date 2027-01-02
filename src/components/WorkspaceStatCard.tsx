import type { ReactNode } from "react";

interface Props {
  label: string;
  value: string | number;
  description?: string;
  icon: ReactNode;
  color?: "violet" | "blue" | "green" | "orange";
}

export default function WorkspaceStatCard({
  label,
  value,
  description,
  icon,
  color = "violet",
}: Props) {
  return (
    <article className={`afrinet-workspace-stat ${color}`}>
      <span>{icon}</span>
      <small>{label}</small>
      <strong>{value}</strong>
      {description && <p>{description}</p>}
    </article>
  );
}
