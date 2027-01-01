import {
  CheckCircle2,
  Clock3,
  AlertCircle,
  FileText,
  XCircle,
} from "lucide-react";

export type VerificationStatus =
  | "draft"
  | "pending"
  | "under_review"
  | "action_required"
  | "approved"
  | "rejected";

interface Props {
  status: VerificationStatus;
  rejectionReason?: string | null;
  actionMessage?: string | null;
}

const statusInfo: Record<
  VerificationStatus,
  {
    title: string;
    description: string;
    className: string;
    Icon: typeof Clock3;
  }
> = {
  draft: {
    title: "Not submitted",
    description: "Complete the required information and submit for review.",
    className: "status-draft",
    Icon: FileText,
  },
  pending: {
    title: "Pending",
    description: "Your submission is waiting for review.",
    className: "status-pending",
    Icon: Clock3,
  },
  under_review: {
    title: "Under review",
    description: "The AFRINET team is reviewing your submission.",
    className: "status-review",
    Icon: Clock3,
  },
  action_required: {
    title: "Action required",
    description: "Please update the information requested below.",
    className: "status-action",
    Icon: AlertCircle,
  },
  approved: {
    title: "Approved",
    description: "Your verification has been approved.",
    className: "status-approved",
    Icon: CheckCircle2,
  },
  rejected: {
    title: "Not approved",
    description: "Your submission was not approved.",
    className: "status-rejected",
    Icon: XCircle,
  },
};

export default function VerificationStatusCard({
  status,
  rejectionReason,
  actionMessage,
}: Props) {
  const info = statusInfo[status];
  const Icon = info.Icon;

  return (
    <section className={`verification-status-card ${info.className}`}>
      <Icon size={25} />
      <div>
        <strong>{info.title}</strong>
        <p>{info.description}</p>

        {rejectionReason && (
          <p>
            <strong>Review feedback:</strong> {rejectionReason}
          </p>
        )}

        {actionMessage && (
          <p>
            <strong>Required update:</strong> {actionMessage}
          </p>
        )}
      </div>
    </section>
  );
}
