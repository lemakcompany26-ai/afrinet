
import {
  useId,
  type TextareaHTMLAttributes,
} from "react";

interface Props extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  hint?: string;
  error?: string;
}

export default function FintechTextareaField({
  label,
  hint,
  error,
  id,
  className,
  required,
  ...props
}: Props) {
  const generatedId = useId();
  const fieldId = id || `afr-textarea-${generatedId}`;
  const hintId = `${fieldId}-hint`;
  const errorId = `${fieldId}-error`;

  return (
    <div className="afrinet-fintech-field">
      <label htmlFor={fieldId}>
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </label>

      <textarea
        id={fieldId}
        className={className}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={
          error ? errorId : hint ? hintId : undefined
        }
        {...props}
      />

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
