import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

interface Props {
  to: string;
  label?: string;
}

export default function WorkspaceSettingsBackLink({
  to,
  label = "Back to workspace",
}: Props) {
  return (
    <Link to={to} className="afr-settings-back">
      <ArrowLeft size={16} />
      {label}
      <style>{`
        .afr-settings-back {
          display:inline-flex;align-items:center;gap:8px;margin-bottom:17px;
          color:#c4a5fd;text-decoration:none;font-size:11px;font-weight:750
        }
        .afr-settings-back:hover {color:#fff}
      `}</style>
    </Link>
  );
}
