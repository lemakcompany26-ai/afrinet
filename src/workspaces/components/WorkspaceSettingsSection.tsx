import type { ReactNode } from "react";

interface Props {
  title: string;
  description?: string;
  children: ReactNode;
}

export default function WorkspaceSettingsSection({
  title,
  description,
  children,
}: Props) {
  return (
    <section className="afr-settings-section">
      <div className="afr-settings-section-heading">
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      <div className="afr-settings-section-content">{children}</div>

      <style>{`
        .afr-settings-section {margin:23px 0}
        .afr-settings-section-heading {margin-bottom:12px}
        .afr-settings-section-heading h2 {margin:0;color:#fff;font-size:15px}
        .afr-settings-section-heading p {margin:5px 0 0;color:#a99bb9;font-size:11px;line-height:1.6}
        .afr-settings-section-content {display:grid;gap:10px}
      `}</style>
    </section>
  );
}
