
import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  Clock3,
  MapPin,
  MessageCircle,
  Package,
  PackageCheck,
  ShieldCheck,
  Truck,
  Wallet,
} from "lucide-react";

import { getTradeOrder } from "../lib/trade";
import { getOrCreateConversation } from "../lib/social";
import { requireSupabase } from "../lib/supabase";
import type { TradeOrder } from "../types/trade";

type OrderDetails = TradeOrder & {
  payment_status?: string | null;
  seller_ids?: string[] | null;
  escrow_id?: string | null;
  delivery_deadline?: string | null;
  delivery_duration_days?: number | null;
};

function money(value: number) {
  return "₦" + value.toLocaleString("en-NG");
}

function statusLabel(status: string) {
  const labels: Record<string, string> = {
    pending: "Awaiting seller confirmation",
    confirmed: "Order confirmed",
    processing: "Preparing your order",
    shipped: "Order shipped",
    delivered: "Delivered",
    cancelled: "Cancelled",
  };

  return labels[status] || status.replace(/_/g, " ");
}

function statusDescription(status: string) {
  const descriptions: Record<string, string> = {
    pending: "Your payment has been submitted. The seller needs to confirm the order.",
    confirmed: "The seller has confirmed your order.",
    processing: "The seller is preparing your product.",
    shipped: "Your product has been marked as shipped.",
    delivered: "The order has been marked as delivered.",
    cancelled: "This order has been cancelled. Check your wallet and order records for the applicable refund status.",
  };

  return descriptions[status] || "Your order status will appear here.";
}

export default function TradeOrderDetailsPage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState<OrderDetails | null>(null);
  const [currentUserId, setCurrentUserId] = useState("");
  const [loading, setLoading] = useState(true);
  const [chatBusy, setChatBusy] = useState(false);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    if (!id) {
      throw new Error("Order reference is missing.");
    }

    const db = requireSupabase();

    const { data: authData, error: authError } =
      await db.auth.getUser();

    if (authError) throw authError;

    if (!authData.user) {
      navigate("/login", { replace: true });
      return;
    }

    setCurrentUserId(authData.user.id);

    const result = await getTradeOrder(id);

    if (
      result.buyer_id !== authData.user.id &&
      !(result.trade_order_items ?? []).some(
        (item) => item.seller_id === authData.user.id
      )
    ) {
      throw new Error("You do not have access to this order.");
    }

    setOrder(result as OrderDetails);
  }, [id, navigate]);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError("");

      try {
        await refresh();
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load this order."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();

    return () => {
      active = false;
    };
  }, [refresh]);

  async function chatWithSeller() {
    if (!order || chatBusy) return;

    const sellerId =
      order.trade_order_items?.find(
        (item) => item.seller_id !== currentUserId
      )?.seller_id ||
      order.seller_ids?.find(
        (seller) => seller !== currentUserId
      );

    if (!sellerId) {
      setError("The seller for this order could not be identified.");
      return;
    }

    setChatBusy(true);
    setError("");

    try {
      const conversation = await getOrCreateConversation(
        sellerId,
        "trade_order",
        order.id
      );

      navigate("/messages/" + conversation.id);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not open seller chat."
      );
    } finally {
      setChatBusy(false);
    }
  }

  if (loading) {
    return (
      <main className="marketplace-page afr-order-page">
        <div className="afr-order-loading">
          <div className="afr-order-spinner" />
          <p>Loading your order...</p>
        </div>
        <style>{orderStyles}</style>
      </main>
    );
  }

  if (!order) {
    return (
      <main className="marketplace-page afr-order-page">
        <Link to="/naijatrade" className="afr-order-back">
          <ArrowLeft size={17} />
          Back to NaijaTrade
        </Link>

        <div className="afr-order-empty">
          <Package size={38} />
          <h2>Order unavailable</h2>
          <p>{error || "This order could not be found."}</p>
          <Link
            to="/naijatrade"
            className="afr-order-primary"
          >
            Explore products
          </Link>
        </div>

        <style>{orderStyles}</style>
      </main>
    );
  }

  const items = order.trade_order_items ?? [];
  const isBuyer = order.buyer_id === currentUserId;
  const status = order.status || "pending";

  const paymentStatus =
    order.payment_status ||
    (order.escrow_id ? "held" : "not confirmed");

  const deliveryDeadline = order.delivery_deadline
    ? new Date(order.delivery_deadline)
    : null;

  const hasValidDeadline =
    deliveryDeadline !== null &&
    !Number.isNaN(deliveryDeadline.getTime());

  const paymentIsHeld =
    paymentStatus.toLowerCase() === "held" ||
    paymentStatus.toLowerCase() === "paid";

  return (
    <main className="marketplace-page afr-order-page">
      <Link
        to="/naijatrade"
        className="afr-order-back"
      >
        <ArrowLeft size={17} />
        NaijaTrade
      </Link>

      <div className="afr-order-heading">
        <span className="afr-order-kicker">
          AFRINET MARKETPLACE
        </span>

        <h1>Your order</h1>

        <p>
          Reference: #{order.id.slice(0, 8).toUpperCase()}
        </p>
      </div>

      <section className="afr-order-status">
        <div className="afr-order-status-icon">
          <PackageCheck size={25} />
        </div>

        <div className="afr-order-status-content">
          <span>ORDER STATUS</span>
          <h2>{statusLabel(status)}</h2>
          <p>{statusDescription(status)}</p>
        </div>

        <span className="afr-order-status-pill">
          {status}
        </span>
      </section>

      <section className="afr-order-progress">
        <h2>Order progress</h2>

        <div className="afr-order-steps">
          {[
            { key: "pending", label: "Placed" },
            { key: "confirmed", label: "Confirmed" },
            { key: "processing", label: "Processing" },
            { key: "shipped", label: "Shipped" },
            { key: "delivered", label: "Delivered" },
          ].map((step, index) => {
            const sequence = [
              "pending",
              "confirmed",
              "processing",
              "shipped",
              "delivered",
            ];

            const currentIndex = sequence.indexOf(status);
            const completed =
              status !== "cancelled" &&
              currentIndex >= index;

            return (
              <div
                className="afr-order-step"
                key={step.key}
              >
                <div
                  className={
                    completed
                      ? "afr-order-step-dot completed"
                      : "afr-order-step-dot"
                  }
                >
                  {completed ? (
                    <CheckCircle2 size={15} />
                  ) : (
                    index + 1
                  )}
                </div>

                <span>{step.label}</span>
              </div>
            );
          })}
        </div>

        {status === "cancelled" && (
          <p className="afr-order-cancelled">
            This order has been cancelled.
          </p>
        )}
      </section>

      <div className="afr-order-layout">
        <div className="afr-order-main">
          <section className="afr-order-card">
            <div className="afr-order-card-heading">
              <Package size={19} />
              <h2>Products ordered</h2>
            </div>

            {items.map((item) => (
              <div
                className="afr-order-item"
                key={item.id}
              >
                <div className="afr-order-item-icon">
                  <Package size={22} />
                </div>

                <div className="afr-order-item-info">
                  <strong>{item.product_title}</strong>
                  <span>
                    Quantity: {item.quantity}
                  </span>
                  <span>
                    Unit price: {money(Number(item.unit_price))}
                  </span>
                </div>

                <strong className="afr-order-item-total">
                  {money(Number(item.line_total))}
                </strong>
              </div>
            ))}

            <div className="afr-order-total">
              <span>Order total</span>
              <strong>
                {money(Number(order.total_amount))}
              </strong>
            </div>
          </section>

          <section className="afr-order-card">
            <div className="afr-order-card-heading">
              <MapPin size={19} />
              <h2>Delivery information</h2>
            </div>

            <div className="afr-order-delivery-info">
              <strong>{order.delivery_name}</strong>
              <span>{order.delivery_phone}</span>
              <p>{order.delivery_address}</p>

              {order.buyer_note && (
                <div className="afr-order-note">
                  <span>Delivery instructions</span>
                  <p>{order.buyer_note}</p>
                </div>
              )}
            </div>
          </section>

          <section className="afr-order-card">
            <div className="afr-order-card-heading">
              <Truck size={19} />
              <h2>Delivery tracking</h2>
            </div>

            {hasValidDeadline ? (
              <div className="afr-order-deadline">
                <Clock3 size={20} />
                <div>
                  <strong>
                    Delivery deadline
                  </strong>
                  <p>
                    {deliveryDeadline.toLocaleString("en-NG")}
                  </p>
                </div>
              </div>
            ) : (
              <div className="afr-order-delivery-info">
                <strong>Delivery estimate to be confirmed</strong>
                <p>
                  The seller has not provided a verified delivery
                  deadline for this order. A countdown will appear
                  when a real deadline is saved to the order.
                </p>
              </div>
            )}
          </section>
        </div>

        <aside className="afr-order-side">
          <section className="afr-order-card">
            <div className="afr-order-card-heading">
              <Wallet size={19} />
              <h2>Payment details</h2>
            </div>

            <div className="afr-order-payment-row">
              <span>Payment method</span>
              <strong>AFRINET Wallet</strong>
            </div>

            <div className="afr-order-payment-row">
              <span>Payment status</span>
              <strong
                className={
                  paymentIsHeld
                    ? "afr-order-payment-success"
                    : "afr-order-payment-pending"
                }
              >
                {paymentStatus}
              </strong>
            </div>

            <div className="afr-order-payment-row">
              <span>Escrow reference</span>
              <strong>
                {order.escrow_id
                  ? order.escrow_id.slice(0, 8).toUpperCase()
                  : "Not available"}
              </strong>
            </div>

            <div className="afr-order-payment-total">
              <span>Amount</span>
              <strong>
                {money(Number(order.total_amount))}
              </strong>
            </div>

            <div className="afr-order-protection">
              <ShieldCheck size={19} />
              <span>
                <strong>Marketplace payment protection</strong>
                <small>
                  Payment is managed through the AFRINET
                  marketplace escrow process.
                </small>
              </span>
            </div>
          </section>

          <section className="afr-order-card">
            <div className="afr-order-card-heading">
              <MessageCircle size={19} />
              <h2>Seller communication</h2>
            </div>

            <p className="afr-order-chat-description">
              Contact the seller about your product, delivery
              arrangements or order updates.
            </p>

            <button
              type="button"
              className="afr-order-chat-button"
              onClick={() => void chatWithSeller()}
              disabled={chatBusy}
            >
              <MessageCircle size={18} />
              {chatBusy
                ? "Opening chat..."
                : "Chat with seller"}
            </button>
          </section>

          <section className="afr-order-date-card">
            <Clock3 size={17} />
            <div>
              <span>Order placed</span>
              <strong>
                {new Date(order.created_at).toLocaleString(
                  "en-NG"
                )}
              </strong>
            </div>
          </section>
        </aside>
      </div>

      {error && (
        <div className="afr-order-error" role="alert">
          {error}
        </div>
      )}

      <style>{orderStyles}</style>
    </main>
  );
}

const orderStyles = `
.afr-order-page {
  color: #fff;
  padding-bottom: 40px;
}

.afr-order-back {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin: 8px 0 20px;
  color: #c4b5fd;
  text-decoration: none;
  font-size: 12px;
  font-weight: 800;
}

.afr-order-heading {
  margin-bottom: 20px;
}

.afr-order-kicker {
  color: #c4b5fd;
  font-size: 9px;
  font-weight: 900;
  letter-spacing: 1.5px;
}

.afr-order-heading h1 {
  color: #fff;
  font-size: clamp(25px, 5vw, 34px);
  font-weight: 950;
  margin: 7px 0;
}

.afr-order-heading p {
  color: #a99bb8;
  font-size: 11px;
  margin: 0;
}

.afr-order-status {
  display: flex;
  align-items: center;
  gap: 13px;
  padding: 19px;
  border: 1px solid #7651ad77;
  border-radius: 19px;
  background:
    radial-gradient(circle at 90% 0%, #7040a044, transparent 40%),
    linear-gradient(140deg, #241633, #130e1b);
}

.afr-order-status-icon {
  width: 48px;
  height: 48px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border-radius: 14px;
  background: #a3e63518;
  color: #a3e635;
}

.afr-order-status-content {
  flex: 1;
  min-width: 0;
}

.afr-order-status-content > span {
  color: #a3e635;
  font-size: 9px;
  font-weight: 900;
  letter-spacing: 1px;
}

.afr-order-status-content h2 {
  color: #fff;
  font-size: 16px;
  font-weight: 900;
  margin: 5px 0;
}

.afr-order-status-content p {
  color: #b8adc7;
  font-size: 10px;
  line-height: 1.6;
  margin: 0;
}

.afr-order-status-pill {
  flex-shrink: 0;
  padding: 7px 9px;
  border: 1px solid #a3e63544;
  border-radius: 20px;
  background: #a3e63512;
  color: #bef264;
  font-size: 9px;
  font-weight: 900;
  text-transform: capitalize;
}

.afr-order-progress {
  padding: 19px;
  margin-top: 15px;
  border: 1px solid #7651ad55;
  border-radius: 18px;
  background: #1b1227;
}

.afr-order-progress h2 {
  color: #fff;
  font-size: 14px;
  margin: 0 0 20px;
}

.afr-order-steps {
  display: flex;
  justify-content: space-between;
  gap: 5px;
}

.afr-order-step {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  text-align: center;
}

.afr-order-step-dot {
  width: 29px;
  height: 29px;
  display: grid;
  place-items: center;
  border: 1px solid #7651ad77;
  border-radius: 50%;
  background: #21152f;
  color: #a99bb8;
  font-size: 10px;
  font-weight: 900;
}

.afr-order-step-dot.completed {
  border-color: #a3e635;
  background: #a3e635;
  color: #17210a;
}

.afr-order-step > span {
  color: #b8adc7;
  font-size: 9px;
}

.afr-order-cancelled {
  color: #fca5a5;
  font-size: 11px;
  margin: 16px 0 0;
}

.afr-order-layout {
  display: grid;
  grid-template-columns: minmax(0, 1.3fr) minmax(260px, .8fr);
  align-items: start;
  gap: 16px;
  margin-top: 17px;
}

.afr-order-main,
.afr-order-side {
  display: flex;
  flex-direction: column;
  gap: 15px;
  min-width: 0;
}

.afr-order-card {
  padding: 18px;
  border: 1px solid #7651ad55;
  border-radius: 17px;
  background: linear-gradient(145deg, #21152f, #130e1b);
}

.afr-order-card-heading {
  display: flex;
  align-items: center;
  gap: 9px;
  margin-bottom: 17px;
  color: #c4b5fd;
}

.afr-order-card-heading h2 {
  color: #fff;
  font-size: 14px;
  font-weight: 900;
  margin: 0;
}

.afr-order-item {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 13px 0;
  border-bottom: 1px solid #7651ad33;
}

.afr-order-item-icon {
  width: 42px;
  height: 42px;
  display: grid;
  place-items: center;
  flex-shrink: 0;
  border-radius: 11px;
  background: #39234f;
  color: #c4b5fd;
}

.afr-order-item-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.afr-order-item-info strong {
  color: #fff;
  font-size: 11px;
  overflow-wrap: anywhere;
}

.afr-order-item-info span {
  color: #a99bb8;
  font-size: 9px;
}

.afr-order-item-total {
  color: #a3e635;
  font-size: 11px;
  white-space: nowrap;
}

.afr-order-total {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  padding-top: 17px;
  color: #b8adc7;
  font-size: 12px;
}

.afr-order-total strong {
  color: #a3e635;
  font-size: 18px;
  font-weight: 950;
}

.afr-order-delivery-info {
  display: flex;
  flex-direction: column;
  gap: 7px;
  color: #d5cbe1;
  font-size: 11px;
}

.afr-order-delivery-info strong {
  color: #fff;
  font-size: 12px;
}

.afr-order-delivery-info p {
  color: #b8adc7;
  line-height: 1.7;
  margin: 0;
}

.afr-order-note {
  padding: 12px;
  margin-top: 8px;
  border-radius: 11px;
  background: #100b19;
}

.afr-order-note span {
  color: #c4b5fd;
  font-size: 10px;
  font-weight: 800;
}

.afr-order-note p {
  margin-top: 6px;
}

.afr-order-deadline {
  display: flex;
  align-items: flex-start;
  gap: 11px;
  padding: 13px;
  border: 1px solid #7651ad55;
  border-radius: 12px;
  background: #160f21;
  color: #c4b5fd;
}

.afr-order-deadline strong {
  display: block;
  color: #fff;
  font-size: 11px;
}

.afr-order-deadline p {
  color: #a99bb8;
  font-size: 10px;
  margin: 6px 0 0;
}

.afr-order-payment-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 10px;
  margin: 13px 0;
  color: #a99bb8;
  font-size: 10px;
}

.afr-order-payment-row strong {
  color: #fff;
  font-size: 10px;
  text-align: right;
  overflow-wrap: anywhere;
}

.afr-order-payment-success {
  color: #a3e635 !important;
  text-transform: capitalize;
}

.afr-order-payment-pending {
  color: #fbbf24 !important;
  text-transform: capitalize;
}

.afr-order-payment-total {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  padding-top: 15px;
  margin-top: 15px;
  border-top: 1px solid #7651ad44;
  color: #b8adc7;
  font-size: 11px;
}

.afr-order-payment-total strong {
  color: #a3e635;
  font-size: 20px;
  font-weight: 950;
}

.afr-order-protection {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 12px;
  margin-top: 17px;
  border: 1px solid #84cc1633;
  border-radius: 12px;
  background: #84cc1610;
  color: #a3e635;
}

.afr-order-protection strong,
.afr-order-protection small {
  display: block;
}

.afr-order-protection strong {
  color: #d9f99d;
  font-size: 10px;
}

.afr-order-protection small {
  color: #b8c99a;
  font-size: 9px;
  line-height: 1.6;
  margin-top: 5px;
}

.afr-order-chat-description {
  color: #b8adc7;
  font-size: 10px;
  line-height: 1.7;
}

.afr-order-chat-button {
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 8px;
  padding: 13px;
  border: 0;
  border-radius: 12px;
  background: linear-gradient(100deg, #a3e635, #d9f99d);
  color: #17210a;
  font-size: 11px;
  font-weight: 950;
  cursor: pointer;
}

.afr-order-chat-button:disabled {
  opacity: .6;
  cursor: wait;
}

.afr-order-date-card {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 14px;
  border: 1px solid #7651ad55;
  border-radius: 14px;
  background: #1b1227;
  color: #c4b5fd;
}

.afr-order-date-card span,
.afr-order-date-card strong {
  display: block;
}

.afr-order-date-card span {
  color: #a99bb8;
  font-size: 9px;
}

.afr-order-date-card strong {
  color: #fff;
  font-size: 10px;
  margin-top: 5px;
}

.afr-order-error {
  padding: 12px;
  margin-top: 15px;
  border: 1px solid #f8717166;
  border-radius: 11px;
  background: #7f1d1d22;
  color: #fca5a5;
  font-size: 11px;
}

.afr-order-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 35px 20px;
  border: 1px solid #7651ad66;
  border-radius: 18px;
  background: #1b1227;
  color: #c4b5fd;
  text-align: center;
}

.afr-order-empty h2 {
  color: #fff;
  margin: 0;
}

.afr-order-empty p {
  color: #b8adc7;
  font-size: 11px;
}

.afr-order-primary {
  padding: 11px 17px;
  border-radius: 10px;
  background: #a3e635;
  color: #17210a;
  font-size: 11px;
  font-weight: 900;
  text-decoration: none;
}

.afr-order-loading {
  min-height: 230px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  color: #c4b5fd;
  font-size: 12px;
}

.afr-order-spinner {
  width: 28px;
  height: 28px;
  border: 3px solid #7651ad55;
  border-top-color: #a3e635;
  border-radius: 50%;
  animation: afr-order-spin .8s linear infinite;
}

@keyframes afr-order-spin {
  to { transform: rotate(360deg); }
}

@media (max-width: 720px) {
  .afr-order-layout {
    grid-template-columns: minmax(0, 1fr);
  }

  .afr-order-status {
    flex-wrap: wrap;
  }

  .afr-order-status-pill {
    margin-left: 60px;
  }

  .afr-order-card {
    padding: 15px;
  }

  .afr-order-step > span {
    font-size: 8px;
  }
}
`;
