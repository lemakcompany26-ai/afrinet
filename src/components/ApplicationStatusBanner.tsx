import {
  Clock3,
  CheckCircle2,
  AlertCircle,
  XCircle,
  FileText,
} from "lucide-react";

export type ApplicationStatus =
  | "draft"
  | "pending"
  | "under_review"
  | "action_required"
  | "approved"
  | "rejected";

interface Props {
  status: ApplicationStatus;
  message?: string;
}

const states = {
  draft: {
    title: "Application not submitted",
    description: "Complete your details and submit your application.",
    Icon: FileText,
  },
  pending: {
    title: "Application pending",
    description: "Your application has been submitted and is awaiting review.",
    Icon: Clock3,
  },
  under_review: {
    title: "Application under review",
    description: "The AFRINET team is currently reviewing your application.",
    Icon: Clock3,
  },
  action_required: {
    title: "Action required",
    description: "Please review the feedback and update your application.",
    Icon: AlertCircle,
  },
  approved: {
    title: "Application approved",
    description: "Your application has been approved.",
    Icon: CheckCircle2,
  },
  rejected: {
    title: "Application not approved",
    description: "Please review the administrator's feedback.",
    Icon: XCircle,
  },
};

export default function ApplicationStatusBanner({
  status,
  message,
}: Props) {
  const item = states[status];
  const Icon = item.Icon;

  return (
    <section className={`afrinet-application-status ${status}`}>
      <span className="afrinet-application-status-icon">
        <Icon size={24} />
      </span>

      <div>
        <strong>{item.title}</strong>
        <p>{message || item.description}</p>
      </div>
    </section>
  );
}
