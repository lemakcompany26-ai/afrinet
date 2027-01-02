import { Info } from "lucide-react";

interface Props {
  children: string;
}

export default function WorkspaceSettingsNotice({ children }: Props) {
  return (
    <div className="afr-settings-notice" role="note">
      <Info size={18} />
      <p>{children}</p>
      <style>{`
        .afr-settings-notice {
          display:flex;align-items:flex-start;gap:10px;padding:13px;
          color:#d8c8e8;border:1px solid rgba(96,165,250,.18);
          border-radius:13px;background:rgba(37,99,235,.08)
        }
        .afr-settings-notice svg {flex:0 0 auto;color:#60a5fa;margin-top:1px}
        .afr-settings-notice p {margin:0;font-size:10px;line-height:1.7}
      `}</style>
    </div>
  );
}
