import { Check } from "lucide-react";

interface Props {
  steps: string[];
  currentStep: number;
}

export default function SetupProgress({
  steps,
  currentStep,
}: Props) {
  return (
    <div className="afrinet-setup-progress">
      <div className="afrinet-progress-track">
        <div
          className="afrinet-progress-fill"
          style={{
            width: `${
              steps.length > 1
                ? ((currentStep - 1) / (steps.length - 1)) * 100
                : 100
            }%`,
          }}
        />
      </div>

      <div className="afrinet-progress-steps">
        {steps.map((step, index) => {
          const number = index + 1;
          const completed = number < currentStep;
          const active = number === currentStep;

          return (
            <div
              key={step}
              className={`afrinet-progress-step ${
                completed ? "completed" : ""
              } ${active ? "active" : ""}`}
            >
              <span>
                {completed ? <Check size={15} /> : number}
              </span>
              <small>{step}</small>
            </div>
          );
        })}
      </div>
    </div>
  );
}
