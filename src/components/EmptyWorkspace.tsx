import type { ReactNode } from "react";

interface Props {
  icon: ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export default function EmptyWorkspace({
  icon,
  title,
  description,
  actionLabel,
  onAction,
}: Props) {
  return (
    <section className="afrinet-empty-workspace">
      <span className="afrinet-empty-workspace-icon">{icon}</span>
      <h2>{title}</h2>
      <p>{description}</p>

      {actionLabel && onAction && (
        <button type="button" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </section>
  );
}
