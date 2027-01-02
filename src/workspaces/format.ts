export function formatNairaFromKobo(value: number | null | undefined) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 2,
  }).format((Number(value) || 0) / 100);
}

export function formatNaira(value: number | null | undefined) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);
}

export function formatWorkspaceDate(value?: string | null) {
  if (!value) return "Not available";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not available";

  return date.toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function getStatusTone(status?: string | null) {
  const value = (status || "").toLowerCase();

  if (["approved", "completed", "delivered", "paid"].includes(value)) {
    return "success";
  }

  if (["rejected", "cancelled", "failed"].includes(value)) {
    return "danger";
  }

  if (["processing", "accepted", "shipped"].includes(value)) {
    return "info";
  }

  return "pending";
}
