import {
  Clock3,
  ShieldCheck,
  AlertCircle,
  FileCheck2,
  XCircle,
} from "lucide-react";

export type IdentityStatus =
  | "draft"
  | "pending"
  | "under_review"
  | "action_required"
  | "approved"
  | "rejected";

interface Props {
  status: IdentityStatus;
  message?: string;
}

const statusDetails = {
  draft: {
    title: "Not submitted",
    description: "Complete your verification information to submit it.",
    Icon: FileCheck2,
    color: "neutral",
  },
  pending: {
    title: "Pending submission review",
    description: "Your verification submission is waiting for review.",
    Icon: Clock3,
    color: "blue",
  },
  under_review: {
    title: "Under review",
    description: "Your submitted information is being checked.",
    Icon: ShieldCheck,
    color: "violet",
  },
  action_required: {
    title: "Action required",
    description: "Please review the requested changes and submit again.",
    Icon: AlertCircle,
    color: "orange",
  },
  approved: {
    title: "Verification approved",
    description: "Your identity verification has been approved.",
    Icon: ShieldCheck,
    color: "green",
  },
  rejected: {
    title: "Verification not approved",
    description: "Your submission was not approved. Review the reason below.",
    Icon: XCircle,
    color: "red",
  },
};

export default function IdentityStatusCard({
  status,
  message,
}: Props) {
  const detail = statusDetails[status];
  const Icon = detail.Icon;

  return (
    <section className={`afrinet-identity-status ${detail.color}`}>
      <span className="afrinet-identity-status-icon">
        <Icon size={24} />
      </span>

      <div>
        <strong>{detail.title}</strong>
        <p>{message || detail.description}</p>
      </div>
    </section>
  );
}
