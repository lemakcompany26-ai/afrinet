import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";

interface Props {
  icon: ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export default function FintechEmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
}: Props) {
  return (
    <section className="afrinet-empty-state">
      <div className="afrinet-empty-state-icon">{icon}</div>

      <h3>{title}</h3>
      <p>{description}</p>

      {actionLabel && onAction && (
        <button type="button" onClick={onAction}>
          {actionLabel}
          <ArrowRight size={17} />
        </button>
      )}
    </section>
  );
}
