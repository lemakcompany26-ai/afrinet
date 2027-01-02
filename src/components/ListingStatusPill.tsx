interface Props {
  status?: string | null;
  active?: boolean;
}

export default function ListingStatusPill({
  status,
  active = false,
}: Props) {
  const normalized = (status || "").toLowerCase();

  let label = "Draft";
  let className = "draft";

  if (normalized === "approved" && active) {
    label = "Published";
    className = "approved";
  } else if (normalized === "approved") {
    label = "Approved · Hidden";
    className = "approved";
  } else if (normalized === "pending") {
    label = "Awaiting review";
    className = "pending";
  } else if (normalized === "rejected") {
    label = "Changes required";
    className = "rejected";
  } else if (normalized === "under_review") {
    label = "Under review";
    className = "review";
  } else if (!active && normalized === "") {
    label = "Not published";
  }

  return (
    <span className={`afrinet-listing-status ${className}`}>
      <span />
      {label}
    </span>
  );
}
