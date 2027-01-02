interface Props {
  status?: string | null;
}

const statuses: Record<string, { label: string; color: string }> = {
  pending: { label: "Pending review", color: "pending" },
  approved: { label: "Approved", color: "approved" },
  rejected: { label: "Rejected", color: "rejected" },
  under_review: { label: "Under review", color: "review" },
};

export default function ListingReviewBadge({ status }: Props) {
  const item = statuses[status ?? "pending"] ?? statuses.pending;

  return (
    <span className={`afrinet-listing-badge ${item.color}`}>
      <span />
      {item.label}
    </span>
  );
}
