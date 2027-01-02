import type { ReactNode } from "react";

interface Props {
  eyebrow: string;
  title: string;
  description: string;
  icon: ReactNode;
}

export default function AccountSetupHeader({
  eyebrow,
  title,
  description,
  icon,
}: Props) {
  return (
    <header className="afrinet-account-setup-header">
      <span className="afrinet-account-setup-header-icon">
        {icon}
      </span>
      <span className="section-kicker">{eyebrow}</span>
      <h1>{title}</h1>
      <p>{description}</p>
    </header>
  );
}
