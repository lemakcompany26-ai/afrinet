import type { ReactNode } from "react";

interface Props {
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
}

export default function WorkspaceSection({
  title,
  description,
  action,
  children,
}: Props) {
  return (
    <section className="afrinet-workspace-section">
      <header>
        <div>
          <h2>{title}</h2>
          {description && <p>{description}</p>}
        </div>
        {action}
      </header>

      <div className="afrinet-workspace-section-content">
        {children}
      </div>
    </section>
  );
}
