
import {
  useId,
  type SelectHTMLAttributes,
} from "react";
import { ChevronDown } from "lucide-react";

interface Option {
  value: string;
  label: string;
  disabled?: boolean;
}

interface Props extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: Option[];
  hint?: string;
  error?: string;
  placeholder?: string;
}

export default function FintechSelectField({
  label,
  options,
  hint,
  error,
  placeholder,
  id,
  className,
  required,
  ...props
}: Props) {
  const generatedId = useId();
  const fieldId = id || `afr-select-${generatedId}`;
  const hintId = `${fieldId}-hint`;
  const errorId = `${fieldId}-error`;

  return (
    <div className="afrinet-fintech-field">
      <label htmlFor={fieldId}>
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </label>

      <div
        className={`afrinet-fintech-select ${error ? "has-error" : ""}`}
        style={{ position: "relative" }}
      >
        <select
          id={fieldId}
          className={className}
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={
            error ? errorId : hint ? hintId : undefined
          }
          {...props}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}

          {options.map((option) => (
            <option
              key={option.value}
              value={option.value}
              disabled={option.disabled}
            >
              {option.label}
            </option>
          ))}
        </select>

        <ChevronDown
          size={16}
          aria-hidden="true"
          style={{
            position: "absolute",
            right: 13,
            top: "50%",
            transform: "translateY(-50%)",
            pointerEvents: "none",
            color: "#c084fc",
          }}
        />
      </div>

      {hint && !error && (
        <small id={hintId}>{hint}</small>
      )}

      {error && (
        <small
          id={errorId}
          className="auth-error"
          role="alert"
        >
          {error}
        </small>
      )}
    </div>
  );
}
