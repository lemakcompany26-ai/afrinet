import type { ReactNode } from "react";

interface Props {
  label: string;
  value: string;
  detail?: string;
  icon: ReactNode;
  tone?: "purple" | "green" | "blue" | "orange";
}

export default function WorkspaceStatCard({
  label,
  value,
  detail,
  icon,
  tone = "purple",
}: Props) {
  return (
    <article className={`afr-workspace-stat-card ${tone}`}>
      <style>{`
        .afr-workspace-stat-card {
          min-width:0;padding:15px;
          border:1px solid rgba(192,132,252,.17);
          border-radius:16px;
          background:linear-gradient(145deg,#21172d,#15101d);
        }
        .afr-workspace-stat-card-top {
          display:flex;align-items:center;justify-content:space-between;
          gap:8px;margin-bottom:14px;
        }
        .afr-workspace-stat-card-icon {
          display:grid;place-items:center;width:36px;height:36px;
          border-radius:11px;color:#c084fc;
          background:rgba(168,85,247,.14);
        }
        .afr-workspace-stat-card small {
          display:block;color:#a99bb9;font-size:10px;
        }
        .afr-workspace-stat-card strong {
          display:block;overflow-wrap:anywhere;
          color:#fff;font-size:clamp(17px,4vw,22px);
          letter-spacing:-.5px;
        }
        .afr-workspace-stat-card p {
          margin:6px 0 0;color:#8e819b;font-size:10px;
        }
        .afr-workspace-stat-card.green .afr-workspace-stat-card-icon {color:#a3e635;background:rgba(132,204,22,.13)}
        .afr-workspace-stat-card.blue .afr-workspace-stat-card-icon {color:#60a5fa;background:rgba(59,130,246,.13)}
        .afr-workspace-stat-card.orange .afr-workspace-stat-card-icon {color:#fb923c;background:rgba(249,115,22,.13)}
      `}</style>

      <div className="afr-workspace-stat-card-top">
        <span className="afr-workspace-stat-card-icon">{icon}</span>
      </div>
      <small>{label}</small>
      <strong>{value}</strong>
      {detail && <p>{detail}</p>}
    </article>
  );
}
