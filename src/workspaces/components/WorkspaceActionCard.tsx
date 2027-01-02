import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import type { ReactNode } from "react";

interface Props {
  title: string;
  description: string;
  to: string;
  icon: ReactNode;
  tone?: "purple" | "green" | "blue" | "orange";
}

export default function WorkspaceActionCard({
  title,
  description,
  to,
  icon,
  tone = "purple",
}: Props) {
  return (
    <Link className={`afr-workspace-action-card ${tone}`} to={to}>
      <style>{`
        .afr-workspace-action-card {
          position:relative;display:flex;flex-direction:column;
          min-height:145px;padding:15px;color:#fff;text-decoration:none;
          border:1px solid rgba(192,132,252,.17);border-radius:16px;
          background:linear-gradient(145deg,#21172d,#15101d);
          transition:transform .18s ease,border-color .18s ease;
        }
        .afr-workspace-action-card:hover {
          transform:translateY(-2px);border-color:rgba(192,132,252,.5);
        }
        .afr-workspace-action-icon {
          display:grid;place-items:center;width:39px;height:39px;
          margin-bottom:14px;color:#c084fc;border-radius:12px;
          background:rgba(168,85,247,.14);
        }
        .afr-workspace-action-card strong {font-size:12px}
        .afr-workspace-action-card p {
          max-width:190px;margin:6px 0 0;color:#a99bb9;
          font-size:10px;line-height:1.5;
        }
        .afr-workspace-action-arrow {
          position:absolute;right:13px;top:15px;color:#c084fc;
        }
        .afr-workspace-action-card.green .afr-workspace-action-icon {color:#a3e635;background:rgba(132,204,22,.13)}
        .afr-workspace-action-card.blue .afr-workspace-action-icon {color:#60a5fa;background:rgba(59,130,246,.13)}
        .afr-workspace-action-card.orange .afr-workspace-action-icon {color:#fb923c;background:rgba(249,115,22,.13)}
      `}</style>

      <span className="afr-workspace-action-icon">{icon}</span>
      <ArrowUpRight className="afr-workspace-action-arrow" size={17} />
      <strong>{title}</strong>
      <p>{description}</p>
    </Link>
  );
}
