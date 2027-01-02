import { CheckCircle2 } from "lucide-react";

export interface FintechChoice {
  value: string;
  title: string;
  description?: string;
  icon?: React.ReactNode;
  color?: "violet" | "blue" | "green" | "orange" | "pink";
}

interface Props {
  choices: FintechChoice[];
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export default function FintechChoiceCards({
  choices,
  value,
  onChange,
  disabled = false,
}: Props) {
  return (
    <div className="afrinet-choice-grid">
      {choices.map((choice) => {
        const selected = value === choice.value;

        return (
          <button
            key={choice.value}
            type="button"
            disabled={disabled}
            aria-pressed={selected}
            onClick={() => onChange(choice.value)}
            className={`afrinet-choice-card ${
              choice.color ?? "violet"
            } ${selected ? "selected" : ""}`}
          >
            {choice.icon && (
              <span className="afrinet-choice-icon">
                {choice.icon}
              </span>
            )}

            <span className="afrinet-choice-title">
              {choice.title}
            </span>

            {choice.description && (
              <span className="afrinet-choice-description">
                {choice.description}
              </span>
            )}

            {selected && (
              <CheckCircle2
                className="afrinet-choice-check"
                size={18}
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
