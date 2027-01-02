import { useRef } from "react";

interface Props {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export default function OtpInput({
  value,
  onChange,
  disabled = false,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const digits = value.replace(/\D/g, "").slice(0, 6);

  function update(raw: string) {
    onChange(raw.replace(/\D/g, "").slice(0, 6));
  }

  return (
    <div
      className="afrinet-otp-control"
      onClick={() => inputRef.current?.focus()}
    >
      <input
        ref={inputRef}
        className="afrinet-otp-real-input"
        type="text"
        inputMode="numeric"
        autoComplete="one-time-code"
        aria-label="Enter six-digit verification code"
        value={digits}
        maxLength={6}
        disabled={disabled}
        onChange={(event) => update(event.target.value)}
        onPaste={(event) => {
          const pasted = event.clipboardData
            .getData("text")
            .replace(/\D/g, "")
            .slice(0, 6);

          if (pasted) {
            event.preventDefault();
            update(pasted);
          }
        }}
      />

      <div className="afrinet-otp-slots" aria-hidden="true">
        {Array.from({ length: 6 }, (_, index) => (
          <span
            key={index}
            className={`afrinet-otp-slot ${
              index === digits.length ? "active" : ""
            } ${digits[index] ? "filled" : ""}`}
          >
            {digits[index] || ""}
          </span>
        ))}
      </div>
    </div>
  );
}
