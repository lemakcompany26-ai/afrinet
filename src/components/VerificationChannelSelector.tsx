import { Mail, MessageCircle, Smartphone } from "lucide-react";

export type IdentityChannel = "email" | "sms" | "whatsapp";

interface Props {
  value: IdentityChannel;
  onChange: (value: IdentityChannel) => void;
  whatsappAvailable?: boolean;
}

const channels = [
  {
    value: "email" as const,
    title: "Email",
    description: "Receive a code in your email inbox.",
    Icon: Mail,
    color: "violet",
  },
  {
    value: "sms" as const,
    title: "SMS",
    description: "Receive a code on your phone.",
    Icon: Smartphone,
    color: "blue",
  },
  {
    value: "whatsapp" as const,
    title: "WhatsApp",
    description: "Receive a code through WhatsApp.",
    Icon: MessageCircle,
    color: "green",
  },
];

export default function IdentityChannelSelector({
  value,
  onChange,
  whatsappAvailable = false,
}: Props) {
  return (
    <div className="afrinet-identity-channel-grid">
      {channels.map(({ value: channel, title, description, Icon, color }) => {
        const unavailable =
          channel === "whatsapp" && !whatsappAvailable;

        return (
          <button
            key={channel}
            type="button"
            disabled={unavailable}
            aria-pressed={value === channel}
            className={`afrinet-identity-channel ${color} ${
              value === channel ? "selected" : ""
            }`}
            onClick={() => onChange(channel)}
          >
            <span className="afrinet-identity-channel-icon">
              <Icon size={22} />
            </span>

            <strong>{title}</strong>
            <small>{description}</small>

            <span className="afrinet-identity-channel-state">
              {unavailable
                ? "Currently unavailable"
                : value === channel
                  ? "Selected"
                  : "Choose channel"}
            </span>
          </button>
        );
      })}
    </div>
  );
}
