import { Check, Clock3, ShieldCheck, XCircle } from "lucide-react";

interface Props {
  status: "draft" | "pending" | "under_review" | "approved" | "rejected";
  rejectionReason?: string | null;
}

const steps = [
  { id: "draft", label: "Draft" },
  { id: "pending", label: "Submitted" },
  { id: "under_review", label: "Review" },
  { id: "approved", label: "Approved" },
];

export default function ModerationTimeline({
  status,
  rejectionReason,
}: Props) {
  const current = steps.findIndex((step) => step.id === status);

  return (
    <section className="afrinet-moderation-timeline">
      <div className="afrinet-moderation-heading">
        <ShieldCheck size={19} />
        <strong>Listing approval progress</strong>
      </div>

      <div className="afrinet-moderation-steps">
        {steps.map((step, index) => {
          const completed =
            status !== "rejected" && current >= index;

          return (
            <div
              key={step.id}
              className={completed ? "completed" : ""}
            >
              <span>
                {completed ? <Check size={14} /> : <Clock3 size={14} />}
              </span>
              <small>{step.label}</small>
            </div>
          );
        })}
      </div>

      {status === "rejected" && (
        <div className="afrinet-moderation-rejection">
          <XCircle size={17} />
          <div>
            <strong>Changes required</strong>
            <p>{rejectionReason || "Please contact support for the review details."}</p>
          </div>
        </div>
      )}
    </section>
  );
}
