
import {
  useId,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  icon?: ReactNode;
  hint?: string;
  error?: string;
}

export default function FintechTextField({
  label,
  icon,
  hint,
  error,
  id,
  className,
  required,
  ...inputProps
}: Props) {
  const generatedId = useId();
  const fieldId = id || `afr-field-${generatedId}`;
  const hintId = `${fieldId}-hint`;
  const errorId = `${fieldId}-error`;

  return (
    <div className="afrinet-fintech-field">
      <label htmlFor={fieldId}>
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </label>

      <div
        className={`afrinet-fintech-input ${error ? "has-error" : ""}`}
      >
        {icon && (
          <span className="afrinet-fintech-field-icon" aria-hidden="true">
            {icon}
          </span>
        )}

        <input
          id={fieldId}
          className={className}
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={
            error ? errorId : hint ? hintId : undefined
          }
          {...inputProps}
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
