import type { ReactNode } from "react";

interface Props {
  title: string;
  description?: string;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
}

export default function SetupSectionCard({
  title,
  description,
  icon,
  children,
  className = "",
}: Props) {
  return (
    <section className={`afrinet-setup-section ${className}`}>
      <div className="afrinet-setup-section-heading">
        {icon && (
          <span className="afrinet-setup-section-icon">
            {icon}
          </span>
        )}

        <div>
          <h2>{title}</h2>
          {description && <p>{description}</p>}
        </div>
      </div>

      <div className="afrinet-setup-section-content">
        {children}
      </div>
    </section>
  );
}
