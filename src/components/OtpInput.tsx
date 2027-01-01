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
  const refs = useRef<Array<HTMLInputElement | null>>([]);

  function update(index: number, raw: string) {
    const digits = raw.replace(/\D/g, "");

    if (!digits) {
      const next = value.split("");
      next[index] = "";
      onChange(next.join("").slice(0, 6));
      return;
    }

    const next = value.padEnd(6, " ").split("");

    for (
      let i = 0;
      i < digits.length && index + i < 6;
      i++
    ) {
      next[index + i] = digits[i];
    }

    onChange(next.join("").replace(/ /g, "").slice(0, 6));

    const nextIndex = Math.min(index + digits.length, 5);
    refs.current[nextIndex]?.focus();
  }

  function pasteCode(event: React.ClipboardEvent<HTMLInputElement>) {
    const pasted = event.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);

    if (!pasted) return;

    event.preventDefault();
    onChange(pasted);
    refs.current[Math.min(pasted.length, 5)]?.focus();
  }

  return (
    <div
      className="afrinet-otp-input"
      role="group"
      aria-label="Six-digit verification code"
    >
      {Array.from({ length: 6 }, (_, index) => (
        <input
          key={index}
          ref={(element) => {
            refs.current[index] = element;
          }}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          autoComplete={index === 0 ? "one-time-code" : "off"}
          maxLength={index === 0 ? 6 : 1}
          aria-label={`Digit ${index + 1}`}
          value={value[index] ?? ""}
          disabled={disabled}
          onChange={(event) => update(index, event.target.value)}
          onPaste={pasteCode}
          onKeyDown={(event) => {
            if (event.key === "Backspace") {
              if (value[index]) {
                const next = value.split("");
                next[index] = "";
                onChange(next.join(""));
              } else if (index > 0) {
                refs.current[index - 1]?.focus();
              }
            }

            if (event.key === "ArrowLeft" && index > 0) {
              refs.current[index - 1]?.focus();
            }

            if (event.key === "ArrowRight" && index < 5) {
              refs.current[index + 1]?.focus();
            }
          }}
          className="afrinet-otp-digit"
        />
      ))}
    </div>
  );
}
