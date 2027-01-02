import type { TextareaHTMLAttributes } from "react";

interface Props extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  hint?: string;
}

export default function FintechTextareaField({
  label,
  hint,
  id,
  ...props
}: Props) {
  const fieldId = id || label.toLowerCase().replace(/[^a-z0-9]+/g, "-");

  return (
    <div className="afrinet-fintech-field">
      <label htmlFor={fieldId}>{label}</label>
      <textarea id={fieldId} {...props} />
      {hint && <small>{hint}</small>}
    </div>
  );
}
