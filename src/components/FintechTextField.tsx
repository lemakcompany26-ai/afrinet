import type { InputHTMLAttributes, ReactNode } from "react";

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
  ...inputProps
}: Props) {
  const fieldId = id || label.toLowerCase().replace(/[^a-z0-9]+/g, "-");

  return (
    <div className="afrinet-fintech-field">
      <label htmlFor={fieldId}>{label}</label>

      <div className="afrinet-fintech-input">
        {icon}
        <input id={fieldId} {...inputProps} />
      </div>

      {hint && !error && <small>{hint}</small>}
      {error && <small className="auth-error">{error}</small>}
    </div>
  );
}
