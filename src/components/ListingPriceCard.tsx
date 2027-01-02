interface Props {
  price: number | null;
  priceType?: "fixed" | "hourly" | "quote";
  currency?: string;
}

export default function ListingPriceCard({
  price,
  priceType = "fixed",
  currency = "₦",
}: Props) {
  const label =
    priceType === "hourly"
      ? "Per hour"
      : priceType === "quote"
        ? "Request a quote"
        : "Fixed price";

  return (
    <div className="afrinet-listing-price-card">
      <small>{label}</small>
      <strong>
        {priceType === "quote" || price === null
          ? "Negotiable"
          : `${currency}${Number(price).toLocaleString("en-NG")}`}
      </strong>
    </div>
  );
}
