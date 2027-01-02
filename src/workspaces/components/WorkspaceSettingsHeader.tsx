import { Settings2 } from "lucide-react";

interface Props {
  title?: string;
  description?: string;
}

export default function WorkspaceSettingsHeader({
  title = "Settings",
  description = "Manage your AFRINET account and workspace preferences.",
}: Props) {
  return (
    <header className="afr-settings-header">
      <span className="afr-settings-header-icon"><Settings2 size={22} /></span>
      <div>
        <span>ACCOUNT CENTRE</span>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      <style>{`
        .afr-settings-header {display:flex;align-items:center;gap:13px;margin:4px 0 21px}
        .afr-settings-header-icon {
          display:grid;place-items:center;flex:0 0 48px;width:48px;height:48px;
          color:#d8b4fe;border-radius:15px;background:linear-gradient(135deg,#6d28d9,#31204a)
        }
        .afr-settings-header span:not(.afr-settings-header-icon) {
          color:#bd8af4;font-size:9px;font-weight:900;letter-spacing:1.5px
        }
        .afr-settings-header h1 {margin:4px 0;color:#fff;font-size:25px;letter-spacing:-.7px}
        .afr-settings-header p {margin:0;color:#a99bb9;font-size:11px;line-height:1.5}
      `}</style>
    </header>
  );
}
