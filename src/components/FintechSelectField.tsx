import type { SelectHTMLAttributes } from "react";

interface Option {
  value: string;
  label: string;
}

interface Props extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: Option[];
  hint?: string;
}

export default function FintechSelectField({
  label,
  options,
  hint,
  id,
  ...props
}: Props) {
  const fieldId = id || label.toLowerCase().replace(/[^a-z0-9]+/g, "-");

  return (
    <div className="afrinet-fintech-field">
      <label htmlFor={fieldId}>{label}</label>
      <div className="afrinet-fintech-select">
        <select id={fieldId} {...props}>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
      {hint && <small>{hint}</small>}
    </div>
  );
}
