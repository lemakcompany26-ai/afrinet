import { ShieldCheck } from "lucide-react";

interface Props {
  title?: string;
  children: string;
}

export default function ReviewNotice({
  title = "Review and approval",
  children,
}: Props) {
  return (
    <aside className="afrinet-review-notice">
      <span><ShieldCheck size={20} /></span>
      <div>
        <strong>{title}</strong>
        <p>{children}</p>
      </div>
    </aside>
  );
}
