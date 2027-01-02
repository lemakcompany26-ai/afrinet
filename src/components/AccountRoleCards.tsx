import {
  UserRound,
  BriefcaseBusiness,
  Store,
  Layers3,
  CheckCircle2,
} from "lucide-react";
import type { AccountRole } from "../types/auth";

interface Props {
  value: AccountRole;
  onChange: (role: AccountRole) => void;
  disabled?: boolean;
}

const roles = [
  {
    value: "customer" as const,
    title: "Customer",
    description: "Shop products and hire professionals.",
    Icon: UserRound,
    color: "violet",
  },
  {
    value: "professional" as const,
    title: "Professional",
    description: "Offer services and receive bookings.",
    Icon: BriefcaseBusiness,
    color: "blue",
  },
  {
    value: "seller" as const,
    title: "Seller",
    description: "Create a store and sell products.",
    Icon: Store,
    color: "orange",
  },
  {
    value: "both" as const,
    title: "Professional + Seller",
    description: "Offer services and sell products.",
    Icon: Layers3,
    color: "green",
  },
];

export default function AccountRoleCards({
  value,
  onChange,
  disabled = false,
}: Props) {
  return (
    <div className="afrinet-role-grid">
      {roles.map(({ value: role, title, description, Icon, color }) => {
        const selected = value === role;

        return (
          <button
            type="button"
            key={role}
            disabled={disabled}
            aria-pressed={selected}
            onClick={() => onChange(role)}
            className={`afrinet-role-card ${color} ${
              selected ? "selected" : ""
            }`}
          >
            <span className="afrinet-role-icon">
              <Icon size={23} />
            </span>

            <span className="afrinet-role-title">{title}</span>
            <span className="afrinet-role-description">
              {description}
            </span>

            {selected && (
              <span className="afrinet-role-selected">
                <CheckCircle2 size={15} /> Selected
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
