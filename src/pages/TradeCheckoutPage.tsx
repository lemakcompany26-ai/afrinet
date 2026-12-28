
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import {
  getTradeProduct,
  placeTradeOrder,
} from "../lib/trade";
import type { TradeProduct } from "../types/trade";

export default function TradeCheckoutPage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] =
    useState<TradeProduct | null>(null);

  const [quantity, setQuantity] = useState(1);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    setLoading(true);
    setError("");

    getTradeProduct(id)
      .then((result) => {
        if (active) setProduct(result);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load this product."
          );
          setProduct(null);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!product || submitting) return;

    setSubmitting(true);
    setError("");

    try {
      const order = await placeTradeOrder(
        product,
        quantity,
        {
          delivery_name: name.trim(),
          delivery_phone: phone.trim(),
          delivery_address: address.trim(),
          buyer_note: note.trim(),
        }
      );

      navigate(
        `/naijatrade/orders/${order.id}`,
        { replace: true }
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not submit your order."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <main className="marketplace-page">
        <p>Loading checkout...</p>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="marketplace-page">
        <p className="trade-error">
          {error || "Product unavailable."}
        </p>

        <Link to="/naijatrade">
          Return to marketplace
        </Link>
      </main>
    );
  }

  return (
    <main className="marketplace-page trade-form-page">
      <span className="marketplace-eyebrow">
        ORDER DETAILS
      </span>

      <h1>Checkout</h1>

      <div className="trade-checkout-summary">
        <strong>{product.title}</strong>

        <p>
          ₦
          {Number(product.price).toLocaleString("en-NG")} each
        </p>

        <label>
          Quantity

          <input
            type="number"
            min="1"
            max={product.stock_quantity}
            value={quantity}
            onChange={(event) => {
              const next = Number(event.target.value) || 1;

              setQuantity(
                Math.max(
                  1,
                  Math.min(
                    product.stock_quantity,
                    next
                  )
                )
              );
            }}
          />
        </label>

        <h2>
          ₦
          {(
            Number(product.price) * quantity
          ).toLocaleString("en-NG")}
        </h2>

        <small>
          Final stock and price are checked again by
          the database when you submit.
        </small>
      </div>

      <form
        className="trade-form"
        onSubmit={handleSubmit}
      >
        <label>
          Recipient full name

          <input
            required
            maxLength={120}
            value={name}
            onChange={(event) =>
              setName(event.target.value)
            }
          />
        </label>

        <label>
          Phone number

          <input
            required
            type="tel"
            maxLength={30}
            value={phone}
            onChange={(event) =>
              setPhone(event.target.value)
            }
          />
        </label>

        <label>
          Delivery address

          <textarea
            required
            minLength={5}
            maxLength={500}
            rows={3}
            value={address}
            onChange={(event) =>
              setAddress(event.target.value)
            }
          />
        </label>

        <label>
          Note to seller (optional)

          <textarea
            maxLength={1000}
            rows={2}
            value={note}
            onChange={(event) =>
              setNote(event.target.value)
            }
          />
        </label>

        <button
          className="trade-buy-button"
          type="submit"
          disabled={
            submitting || product.stock_quantity < 1
          }
        >
          {submitting
            ? "Submitting order..."
            : "Place order"}
        </button>

        {error && (
          <p className="trade-error" role="alert">
            {error}
          </p>
        )}

        <small>
          This creates an order request. Online payment
          integration will be connected separately.
        </small>
      </form>
    </main>
  );
}
