import { Mail, MessageCircle, Smartphone } from "lucide-react";

export type VerificationChannel = "email" | "sms" | "whatsapp";

interface Props {
  value: VerificationChannel;
  onChange: (channel: VerificationChannel) => void;
  whatsappAvailable?: boolean;
  disabled?: boolean;
}

const channels = [
  {
    value: "email" as const,
    title: "Email",
    description: "Receive your verification code by email.",
    Icon: Mail,
  },
  {
    value: "sms" as const,
    title: "Phone / SMS",
    description: "Receive your verification code by text message.",
    Icon: Smartphone,
  },
  {
    value: "whatsapp" as const,
    title: "WhatsApp",
    description: "Receive your verification code through WhatsApp.",
    Icon: MessageCircle,
  },
];

export default function VerificationChannelSelector({
  value,
  onChange,
  whatsappAvailable = false,
  disabled = false,
}: Props) {
  return (
    <fieldset className="verification-channel-fieldset">
      <legend>Choose how to receive your verification code</legend>

      <div className="verification-channel-grid">
        {channels.map(({ value: channel, title, description, Icon }) => {
          const unavailable =
            channel === "whatsapp" && !whatsappAvailable;

          return (
            <button
              key={channel}
              type="button"
              className={`verification-channel-card ${
                value === channel ? "selected" : ""
              }`}
              aria-pressed={value === channel}
              disabled={disabled || unavailable}
              onClick={() => onChange(channel)}
            >
              <Icon size={21} />
              <strong>{title}</strong>
              <span>{description}</span>

              {unavailable && (
                <small>
                  Not currently available
                </small>
              )}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
