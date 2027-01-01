import {
  CheckCircle2,
  Circle,
  FileText,
  MapPin,
  ShieldCheck,
} from "lucide-react";

interface Props {
  currentStep: number;
}

const steps = [
  { title: "Contact verification", Icon: ShieldCheck },
  { title: "Address information", Icon: MapPin },
  { title: "Identity document", Icon: FileText },
  { title: "Review and submit", Icon: CheckCircle2 },
];

export default function IdentityVerificationSteps({
  currentStep,
}: Props) {
  return (
    <nav
      className="identity-verification-steps"
      aria-label="Identity verification progress"
    >
      {steps.map(({ title, Icon }, index) => {
        const number = index + 1;
        const complete = currentStep > number;
        const current = currentStep === number;

        return (
          <div
            key={title}
            className={`identity-step ${
              complete ? "complete" : ""
            } ${current ? "current" : ""}`}
            aria-current={current ? "step" : undefined}
          >
            <span className="identity-step-icon">
              {complete ? (
                <CheckCircle2 size={20} />
              ) : current ? (
                <Icon size={20} />
              ) : (
                <Circle size={20} />
              )}
            </span>
            <span>{title}</span>
          </div>
        );
      })}
    </nav>
  );
}
