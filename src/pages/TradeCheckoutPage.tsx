
import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  LockKeyhole,
  MapPin,
  Package,
  ShieldCheck,
  Wallet,
} from "lucide-react";

import { getTradeProduct } from "../lib/trade";
import { requireSupabase } from "../lib/supabase";
import type { TradeProduct } from "../types/trade";

type ProductWithDelivery = TradeProduct & {
  delivery_duration_days?: number | null;
};

function formatNaira(value: number) {
  return "₦" + value.toLocaleString("en-NG");
}

function createCheckoutKey() {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }

  return (
    "trade-" +
    Date.now().toString(36) +
    "-" +
    Math.random().toString(36).slice(2) +
    Math.random().toString(36).slice(2)
  );
}

export default function TradeCheckoutPage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] =
    useState<ProductWithDelivery | null>(null);

  const [quantity, setQuantity] = useState(1);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Reuse the same key if a request fails or the connection drops.
  const checkoutKey = useRef(createCheckoutKey());

  useEffect(() => {
    let active = true;

    async function loadProduct() {
      if (!id) {
        setError("Product information is missing.");
        setLoading(false);
        return;
      }

      setLoading(true);
      setError("");

      try {
        const result = await getTradeProduct(id);

        if (active) {
          setProduct(result as ProductWithDelivery);
        }
      } catch (err) {
        if (active) {
          setProduct(null);
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load this product."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadProduct();

    return () => {
      active = false;
    };
  }, [id]);

  const unitPrice = Number(product?.price ?? 0);
  const total = unitPrice * quantity;

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!product || submitting) return;

    setError("");

    if (!Number.isInteger(quantity) || quantity < 1) {
      setError("Select a valid quantity.");
      return;
    }

    if (quantity > product.stock_quantity) {
      setError("The selected quantity exceeds available stock.");
      return;
    }

    if (product.seller_id === "") {
      setError("This product has no valid seller.");
      return;
    }

    if (!name.trim() || name.trim().length < 2) {
      setError("Enter the recipient's full name.");
      return;
    }

    if (phone.trim().length < 7) {
      setError("Enter a valid delivery phone number.");
      return;
    }

    if (address.trim().length < 8) {
      setError("Enter a complete delivery address.");
      return;
    }

    setSubmitting(true);

    try {
      const db = requireSupabase();

      const { data: authData, error: authError } =
        await db.auth.getUser();

      if (authError) throw authError;

      if (!authData.user) {
        navigate("/login", { replace: true });
        return;
      }

      if (authData.user.id === product.seller_id) {
        throw new Error("You cannot purchase your own product.");
      }

      /*
       * This RPC performs all important checkout work inside
       * one database transaction:
       * - Creates the order and order item.
       * - Rechecks product availability and current price.
       * - Checks the buyer's wallet balance.
       * - Debits the wallet.
       * - Creates marketplace escrow.
       * - Marks the order as paid.
       *
       * Never replace this with a direct client-side wallet update.
       */
      const { data: orderId, error: checkoutError } =
        await db.rpc("afrinet_checkout_trade_order", {
          p_items: [
            {
              product_id: product.id,
              quantity,
            },
          ],
          p_delivery_name: name.trim(),
          p_delivery_phone: phone.trim(),
          p_delivery_address: address.trim(),
          p_buyer_note: note.trim(),
          p_idempotency_key: checkoutKey.current,
        });

      if (checkoutError) {
        throw checkoutError;
      }

      if (!orderId || typeof orderId !== "string") {
        throw new Error(
          "Payment could not be confirmed. Please check your orders before trying again."
        );
      }

      navigate(
        `/naijatrade/orders/${orderId}`,
        { replace: true }
      );
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Your wallet checkout could not be completed.";

      const lower = message.toLowerCase();

      if (
        lower.includes("insufficient wallet balance") ||
        lower.includes("wallet account not found")
      ) {
        setError(
          "Your AFRINET Wallet does not have enough available balance. Fund your wallet and return to checkout."
        );
      } else if (
        lower.includes("product is unavailable") ||
        lower.includes("selected product")
      ) {
        setError(
          "This product is no longer available. Return to the marketplace to check its latest availability."
        );
      } else if (
        lower.includes("authentication required")
      ) {
        navigate("/login", { replace: true });
      } else {
        setError(message);
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <main className="marketplace-page afr-checkout-page">
        <div className="afr-checkout-loading">
          <div className="afr-checkout-spinner" />
          <p>Preparing secure checkout...</p>
        </div>
        <style>{checkoutStyles}</style>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="marketplace-page afr-checkout-page">
        <Link to="/naijatrade" className="afr-checkout-back">
          <ArrowLeft size={17} />
          Back to marketplace
        </Link>

        <div className="afr-checkout-error-card">
          <Package size={35} />
          <h2>Product unavailable</h2>
          <p>{error || "This product could not be found."}</p>
          <Link to="/naijatrade" className="afr-checkout-primary">
            Explore products
          </Link>
        </div>

        <style>{checkoutStyles}</style>
      </main>
    );
  }

  const productImage =
    product.image_urls?.[0] || product.image_url;

  const deliveryDays = Number(
    product.delivery_duration_days ?? 0
  );

  const hasDeliveryEstimate =
    Number.isInteger(deliveryDays) &&
    deliveryDays >= 1 &&
    deliveryDays <= 365;

  return (
    <main className="marketplace-page afr-checkout-page">
      <Link
        to={"/naijatrade/product/" + product.id}
        className="afr-checkout-back"
      >
        <ArrowLeft size={17} />
        Back to product
      </Link>

      <div className="afr-checkout-heading">
        <span className="afr-checkout-kicker">
          SECURE MARKETPLACE CHECKOUT
        </span>
        <h1>Complete your order</h1>
        <p>
          Confirm your delivery details and pay directly from
          your AFRINET Wallet.
        </p>
      </div>

      <div className="afr-checkout-layout">
        <section className="afr-checkout-main">
          <div className="afr-checkout-card">
            <div className="afr-checkout-card-heading">
              <span className="afr-checkout-step">01</span>
              <div>
                <h2>Delivery information</h2>
                <p>Where should we deliver your order?</p>
              </div>
            </div>

            <form
              id="afr-trade-checkout-form"
              onSubmit={handleSubmit}
            >
              <label className="afr-checkout-label">
                Recipient full name

                <input
                  required
                  minLength={2}
                  maxLength={120}
                  autoComplete="name"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(event) =>
                    setName(event.target.value)
                  }
                />
              </label>

              <label className="afr-checkout-label">
                Phone number

                <input
                  required
                  type="tel"
                  minLength={7}
                  maxLength={30}
                  autoComplete="tel"
                  placeholder="e.g. 08012345678"
                  value={phone}
                  onChange={(event) =>
                    setPhone(event.target.value)
                  }
                />
              </label>

              <label className="afr-checkout-label">
                Delivery address

                <textarea
                  required
                  minLength={8}
                  maxLength={500}
                  rows={4}
                  autoComplete="street-address"
                  placeholder="House number, street, area, city and state"
                  value={address}
                  onChange={(event) =>
                    setAddress(event.target.value)
                  }
                />
              </label>

              <label className="afr-checkout-label">
                Additional instructions
                <span className="afr-checkout-optional">
                  Optional
                </span>

                <textarea
                  maxLength={1000}
                  rows={3}
                  placeholder="Any useful information for the seller..."
                  value={note}
                  onChange={(event) =>
                    setNote(event.target.value)
                  }
                />
              </label>
            </form>
          </div>

          <div className="afr-checkout-card">
            <div className="afr-checkout-card-heading">
              <span className="afr-checkout-step">02</span>
              <div>
                <h2>Delivery estimate</h2>
                <p>Expected delivery information</p>
              </div>
            </div>

            <div className="afr-checkout-delivery">
              <div className="afr-checkout-delivery-icon">
                <MapPin size={21} />
              </div>

              <div>
                <strong>
                  {hasDeliveryEstimate
                    ? `${deliveryDays} day${deliveryDays === 1 ? "" : "s"} estimated`
                    : "Delivery estimate to be confirmed"}
                </strong>

                <p>
                  {hasDeliveryEstimate
                    ? "The order countdown will use the delivery estimate saved for this product."
                    : "The seller needs to confirm the delivery duration. No countdown will be invented."}
                </p>
              </div>
            </div>
          </div>
        </section>

        <aside className="afr-checkout-sidebar">
          <div className="afr-checkout-card afr-order-summary">
            <div className="afr-checkout-card-heading">
              <span className="afr-checkout-step">03</span>
              <div>
                <h2>Order summary</h2>
                <p>Review your purchase</p>
              </div>
            </div>

            <div className="afr-checkout-product">
              <div className="afr-checkout-product-image">
                {productImage ? (
                  <img
                    src={productImage}
                    alt={product.title}
                  />
                ) : (
                  <Package size={30} />
                )}
              </div>

              <div className="afr-checkout-product-info">
                <strong>{product.title}</strong>
                <span>
                  {product.trade_stores?.store_name ||
                    "AFRINET seller"}
                </span>
                <b>{formatNaira(unitPrice)}</b>
              </div>
            </div>

            <div className="afr-checkout-quantity">
              <span>Quantity</span>

              <div className="afr-checkout-quantity-control">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  disabled={quantity <= 1}
                  onClick={() =>
                    setQuantity((value) =>
                      Math.max(1, value - 1)
                    )
                  }
                >
                  −
                </button>

                <strong>{quantity}</strong>

                <button
                  type="button"
                  aria-label="Increase quantity"
                  disabled={quantity >= product.stock_quantity}
                  onClick={() =>
                    setQuantity((value) =>
                      Math.min(product.stock_quantity, value + 1)
                    )
                  }
                >
                  +
                </button>
              </div>
            </div>

            <div className="afr-checkout-stock">
              {product.stock_quantity} units currently available
            </div>

            <div className="afr-checkout-divider" />

            <div className="afr-checkout-total-row">
              <span>Product subtotal</span>
              <strong>{formatNaira(total)}</strong>
            </div>

            <div className="afr-checkout-total-row">
              <span>Delivery fee</span>
              <strong>To be confirmed</strong>
            </div>

            <div className="afr-checkout-divider" />

            <div className="afr-checkout-grand-total">
              <span>Amount charged now</span>
              <strong>{formatNaira(total)}</strong>
            </div>

            <p className="afr-checkout-delivery-note">
              The amount charged here is the product subtotal.
              Any separately agreed delivery charge must be
              confirmed before it is collected.
            </p>

            {error && (
              <div
                className="afr-checkout-error"
                role="alert"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              form="afr-trade-checkout-form"
              className="afr-checkout-pay"
              disabled={
                submitting ||
                product.stock_quantity < 1 ||
                !Number.isFinite(total) ||
                total <= 0
              }
            >
              <Wallet size={19} />
              {submitting
                ? "Processing wallet payment..."
                : "Confirm order & pay with AFRINET Wallet"}
            </button>

            <div className="afr-checkout-security">
              <LockKeyhole size={15} />
              Secure wallet payment
            </div>

            <div className="afr-checkout-protection">
              <ShieldCheck size={19} />
              <span>
                <strong>Marketplace payment protection</strong>
                <small>
                  Successful payments are held in marketplace
                  escrow according to AFRINET's order process.
                </small>
              </span>
            </div>
          </div>

          <div className="afr-checkout-wallet-note">
            <CheckCircle2 size={17} />
            <span>
              Payment is made from your AFRINET Wallet.
              External card and bank checkout are not used here.
            </span>
          </div>
        </aside>
      </div>

      <style>{checkoutStyles}</style>
    </main>
  );
}

const checkoutStyles = `
.afr-checkout-page {
  color: #fff;
  padding-bottom: 40px;
}

.afr-checkout-back {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin: 8px 0 20px;
  color: #c4b5fd;
  text-decoration: none;
  font-size: 12px;
  font-weight: 800;
}

.afr-checkout-heading {
  margin-bottom: 22px;
}

.afr-checkout-kicker {
  color: #c4b5fd;
  font-size: 9px;
  font-weight: 900;
  letter-spacing: 1.5px;
}

.afr-checkout-heading h1 {
  color: #fff;
  font-size: clamp(25px, 5vw, 35px);
  font-weight: 950;
  margin: 7px 0;
}

.afr-checkout-heading p {
  color: #b8adc7;
  font-size: 12px;
  line-height: 1.6;
  margin: 0;
}

.afr-checkout-layout {
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(280px, .85fr);
  gap: 18px;
  align-items: start;
}

.afr-checkout-main,
.afr-checkout-sidebar {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}

.afr-checkout-card {
  padding: 19px;
  border: 1px solid #7651ad66;
  border-radius: 19px;
  background: linear-gradient(145deg, #21152f, #130e1b);
}

.afr-checkout-card-heading {
  display: flex;
  align-items: center;
  gap: 11px;
  margin-bottom: 20px;
}

.afr-checkout-step {
  width: 35px;
  height: 35px;
  display: grid;
  place-items: center;
  flex-shrink: 0;
  border: 1px solid #a78bfa66;
  border-radius: 11px;
  background: #39234f;
  color: #d8b4fe;
  font-size: 11px;
  font-weight: 950;
}

.afr-checkout-card-heading h2 {
  color: #fff;
  font-size: 15px;
  font-weight: 900;
  margin: 0 0 4px;
}

.afr-checkout-card-heading p {
  color: #a99bb8;
  font-size: 10px;
  margin: 0;
}

.afr-checkout-label {
  display: block;
  position: relative;
  color: #e9ddff;
  font-size: 11px;
  font-weight: 800;
  margin-bottom: 16px;
}

.afr-checkout-label input,
.afr-checkout-label textarea {
  display: block;
  box-sizing: border-box;
  width: 100%;
  margin-top: 8px;
  padding: 13px;
  border: 1px solid #7651ad66;
  border-radius: 11px;
  outline: none;
  background: #100b19;
  color: #fff;
  font: inherit;
  font-size: 12px;
  resize: vertical;
}

.afr-checkout-label input:focus,
.afr-checkout-label textarea:focus {
  border-color: #a78bfa;
  box-shadow: 0 0 0 3px #8b5cf622;
}

.afr-checkout-label input::placeholder,
.afr-checkout-label textarea::placeholder {
  color: #796c89;
}

.afr-checkout-optional {
  float: right;
  color: #a99bb8;
  font-size: 9px;
  font-weight: 500;
}

.afr-checkout-delivery {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  padding: 14px;
  border: 1px solid #7651ad55;
  border-radius: 13px;
  background: #160f21;
}

.afr-checkout-delivery-icon {
  width: 38px;
  height: 38px;
  display: grid;
  place-items: center;
  flex-shrink: 0;
  border-radius: 11px;
  background: #39234f;
  color: #c4b5fd;
}

.afr-checkout-delivery strong {
  display: block;
  color: #fff;
  font-size: 12px;
}

.afr-checkout-delivery p {
  color: #a99bb8;
  font-size: 10px;
  line-height: 1.6;
  margin: 5px 0 0;
}

.afr-checkout-product {
  display: flex;
  align-items: center;
  gap: 12px;
}

.afr-checkout-product-image {
  width: 76px;
  height: 76px;
  display: grid;
  flex-shrink: 0;
  place-items: center;
  overflow: hidden;
  border-radius: 13px;
  background: #2a1b3b;
  color: #a3e635;
}

.afr-checkout-product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.afr-checkout-product-info {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.afr-checkout-product-info strong {
  color: #fff;
  font-size: 12px;
  line-height: 1.4;
}

.afr-checkout-product-info span {
  color: #a99bb8;
  font-size: 10px;
}

.afr-checkout-product-info b {
  color: #a3e635;
  font-size: 14px;
}

.afr-checkout-quantity {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  margin-top: 20px;
  color: #d5cbe1;
  font-size: 11px;
}

.afr-checkout-quantity-control {
  display: flex;
  align-items: center;
  gap: 15px;
}

.afr-checkout-quantity-control button {
  width: 31px;
  height: 31px;
  border: 1px solid #7651ad77;
  border-radius: 9px;
  background: #382451;
  color: #fff;
  font-size: 19px;
  cursor: pointer;
}

.afr-checkout-quantity-control button:disabled {
  opacity: .35;
  cursor: not-allowed;
}

.afr-checkout-quantity-control strong {
  min-width: 15px;
  text-align: center;
  color: #fff;
}

.afr-checkout-stock {
  color: #a3e635;
  font-size: 10px;
  margin-top: 8px;
}

.afr-checkout-divider {
  height: 1px;
  background: #7651ad44;
  margin: 17px 0;
}

.afr-checkout-total-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  color: #b8adc7;
  font-size: 11px;
  margin: 12px 0;
}

.afr-checkout-total-row strong {
  color: #fff;
  font-size: 11px;
}

.afr-checkout-grand-total {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.afr-checkout-grand-total span {
  color: #b8adc7;
  font-size: 11px;
}

.afr-checkout-grand-total strong {
  color: #a3e635;
  font-size: 25px;
  font-weight: 950;
}

.afr-checkout-delivery-note {
  color: #a99bb8;
  font-size: 9px;
  line-height: 1.6;
  margin: 10px 0 16px;
}

.afr-checkout-pay {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  padding: 15px 12px;
  border: 0;
  border-radius: 13px;
  background: linear-gradient(100deg, #a3e635, #d9f99d);
  color: #17210a;
  font-size: 12px;
  font-weight: 950;
  cursor: pointer;
}

.afr-checkout-pay:disabled {
  opacity: .55;
  cursor: wait;
}

.afr-checkout-security {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 6px;
  color: #a3e635;
  font-size: 10px;
  margin-top: 13px;
}

.afr-checkout-protection {
  display: flex;
  gap: 10px;
  padding: 12px;
  margin-top: 15px;
  border: 1px solid #84cc1633;
  border-radius: 12px;
  background: #84cc1610;
  color: #a3e635;
}

.afr-checkout-protection strong,
.afr-checkout-protection small {
  display: block;
}

.afr-checkout-protection strong {
  color: #d9f99d;
  font-size: 10px;
}

.afr-checkout-protection small {
  color: #b8c99a;
  font-size: 9px;
  line-height: 1.6;
  margin-top: 4px;
}

.afr-checkout-wallet-note {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 13px;
  border: 1px solid #7651ad55;
  border-radius: 13px;
  background: #1b1227;
  color: #c4b5fd;
  font-size: 10px;
  line-height: 1.6;
}

.afr-checkout-error {
  padding: 11px;
  border: 1px solid #f8717166;
  border-radius: 10px;
  background: #7f1d1d22;
  color: #fca5a5;
  font-size: 10px;
  line-height: 1.6;
  margin: 12px 0;
}

.afr-checkout-error-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 11px;
  padding: 35px 20px;
  border: 1px solid #7651ad66;
  border-radius: 18px;
  background: #1b1227;
  color: #c4b5fd;
  text-align: center;
}

.afr-checkout-error-card h2 {
  color: #fff;
  margin: 0;
}

.afr-checkout-error-card p {
  color: #b8adc7;
  font-size: 12px;
}

.afr-checkout-primary {
  padding: 11px 17px;
  border-radius: 10px;
  background: #a3e635;
  color: #17210a;
  font-size: 11px;
  font-weight: 900;
  text-decoration: none;
}

.afr-checkout-loading {
  min-height: 230px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 12px;
  color: #c4b5fd;
  font-size: 12px;
}

.afr-checkout-spinner {
  width: 29px;
  height: 29px;
  border: 3px solid #7651ad55;
  border-top-color: #a3e635;
  border-radius: 50%;
  animation: afr-checkout-spin .8s linear infinite;
}

@keyframes afr-checkout-spin {
  to { transform: rotate(360deg); }
}

@media (max-width: 720px) {
  .afr-checkout-layout {
    grid-template-columns: minmax(0, 1fr);
  }

  .afr-checkout-sidebar {
    order: -1;
  }

  .afr-checkout-card {
    padding: 16px;
  }
}
`;
