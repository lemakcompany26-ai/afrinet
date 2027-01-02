import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";

interface Props {
  title: string;
  description: string;
  to: string;
  icon: ReactNode;
  tone?: "purple" | "green" | "blue" | "orange";
  tag?: string;
}

export default function WorkspaceSettingsCard({
  title,
  description,
  to,
  icon,
  tone = "purple",
  tag,
}: Props) {
  return (
    <Link to={to} className={`afr-settings-card ${tone}`}>
      <span className="afr-settings-card-icon">{icon}</span>
      <span className="afr-settings-card-copy">
        <strong>{title}</strong>
        <small>{description}</small>
        {tag && <em>{tag}</em>}
      </span>
      <ArrowUpRight size={17} className="afr-settings-card-arrow" />
      <style>{`
        .afr-settings-card {
          display:flex;align-items:center;gap:13px;min-width:0;
          padding:15px;color:#fff;text-decoration:none;
          border:1px solid rgba(192,132,252,.15);border-radius:16px;
          background:linear-gradient(135deg,#21172d,#15101d);
          transition:border-color .18s ease,transform .18s ease;
        }
        .afr-settings-card:hover {transform:translateY(-2px);border-color:#9b5de5}
        .afr-settings-card-icon {
          display:grid;place-items:center;flex:0 0 43px;width:43px;height:43px;
          color:#c084fc;border-radius:13px;background:rgba(168,85,247,.14)
        }
        .afr-settings-card.green .afr-settings-card-icon {color:#a3e635;background:rgba(132,204,22,.13)}
        .afr-settings-card.blue .afr-settings-card-icon {color:#60a5fa;background:rgba(59,130,246,.13)}
        .afr-settings-card.orange .afr-settings-card-icon {color:#fb923c;background:rgba(249,115,22,.13)}
        .afr-settings-card-copy {display:grid;gap:5px;flex:1;min-width:0}
        .afr-settings-card-copy strong {font-size:12px}
        .afr-settings-card-copy small {color:#a99bb9;font-size:10px;line-height:1.5}
        .afr-settings-card-copy em {width:max-content;padding:3px 7px;color:#c4a5fd;border-radius:20px;background:#30203f;font-size:9px;font-style:normal}
        .afr-settings-card-arrow {flex:0 0 auto;color:#a78bfa}
      `}</style>
    </Link>
  );
}
