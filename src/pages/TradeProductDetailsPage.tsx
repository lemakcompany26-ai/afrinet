
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  MapPin,
  MessageCircle,
  Package,
  ShieldCheck,
  ShoppingBag,
  Store,
} from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { getTradeProduct } from "../lib/trade";
import { getOrCreateConversation } from "../lib/social";
import { OnlineAvatar } from "../components/OnlinePresenceProvider";
import type { TradeProduct } from "../types/trade";

export default function TradeProductDetailsPage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState<TradeProduct | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [chatBusy, setChatBusy] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadProduct() {
      setLoading(true);
      setError("");

      try {
        const item = await getTradeProduct(id);
        if (active) setProduct(item);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Product could not be loaded."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    if (id) {
      void loadProduct();
    } else {
      setError("Product reference is missing.");
      setLoading(false);
    }

    return () => {
      active = false;
    };
  }, [id]);

  async function messageSeller() {
    if (!product || chatBusy) return;

    setChatBusy(true);
    setError("");

    try {
      const conversation = await getOrCreateConversation(
        product.seller_id,
        "trade_product",
        product.id
      );

      navigate(`/messages/${conversation.id}`);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Could not open seller chat.";

      if (message.toLowerCase().includes("sign in")) {
        navigate("/login");
      } else {
        setError(message);
      }
    } finally {
      setChatBusy(false);
    }
  }

  if (loading) {
    return (
      <main className="marketplace-page afr-product-loading">
        <div className="afr-product-spinner" />
        <p>Loading product details...</p>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="marketplace-page afr-product-error">
        <div className="afr-product-error-icon">
          <Package size={34} />
        </div>
        <h2>Product unavailable</h2>
        <p>{error || "This product could not be found."}</p>
        <Link to="/naijatrade" className="afr-product-back-button">
          <ArrowLeft size={16} />
          Back to NaijaTrade
        </Link>
      </main>
    );
  }

  const storeName =
    product.trade_stores?.store_name || "AFRINET seller";

  const isAvailable =
    product.is_active && product.stock_quantity > 0;

  return (
    <main className="marketplace-page afr-product-page">
      <Link to="/naijatrade" className="afr-product-back-link">
        <ArrowLeft size={17} />
        Back to marketplace
      </Link>

      <div className="afr-product-layout">
        <section className="afr-product-gallery">
          <div className="afr-product-main-image">
            {product.image_url ? (
              <img src={product.image_url} alt={product.title} />
            ) : (
              <div className="afr-product-image-placeholder">
                <Package size={65} />
                <span>No product image available</span>
              </div>
            )}

            <span className="afr-product-approved">
              <ShieldCheck size={14} />
              Approved listing
            </span>
          </div>

          {product.image_urls && product.image_urls.length > 0 && (
            <div className="afr-product-image-count">
              {product.image_urls.length} product images available
            </div>
          )}
        </section>

        <section className="afr-product-information">
          <div className="afr-product-category">
            {product.category}
          </div>

          <h1>{product.title}</h1>

          <div className="afr-product-price">
            ₦{Number(product.price).toLocaleString("en-NG")}
          </div>

          <div className="afr-product-status">
            <span className={isAvailable ? "available" : "unavailable"}>
              <span className="afr-product-status-dot" />
              {isAvailable
                ? `${product.stock_quantity} available in stock`
                : "Currently unavailable"}
            </span>

            <span className="afr-product-condition">
              {product.condition || "Condition not specified"}
            </span>
          </div>

          <div className="afr-product-divider" />

          <div className="afr-product-description">
            <h3>Product description</h3>
            <p>
              {product.description ||
                "Contact the seller for more information about this product."}
            </p>
          </div>

          <div className="afr-product-delivery-note">
            <Package size={19} />
            <div>
              <strong>Delivery information</strong>
              <p>
                Confirm the delivery arrangement and estimated
                delivery duration with the seller before ordering.
              </p>
            </div>
          </div>

          <div className="afr-product-location">
            <MapPin size={17} />
            <span>
              {product.trade_stores?.location ||
                "Seller location not provided"}
            </span>
          </div>

          <div className="afr-product-divider" />

          <section className="afr-product-seller">
            <div className="afr-product-seller-heading">
              <span>SELLER INFORMATION</span>
              <ShieldCheck size={16} />
            </div>

            <div className="afr-product-seller-row">
              <OnlineAvatar
                userId={product.seller_id}
                displayName={storeName}
                size={54}
              />

              <div className="afr-product-seller-details">
                <strong>{storeName}</strong>
                <span>AFRINET marketplace seller</span>
              </div>

              <Link
                to={`/naijatrade/seller/${product.seller_id}`}
                className="afr-product-store-link"
              >
                Store
                <ArrowUpRight size={15} />
              </Link>
            </div>

            <Link
              to={`/naijatrade/seller/${product.seller_id}`}
              className="afr-product-all-listings"
            >
              <Store size={17} />
              View seller's other products
              <ArrowUpRight size={16} />
            </Link>
          </section>

          {error && (
            <div className="afr-product-inline-error">
              {error}
            </div>
          )}

          <div className="afr-product-actions">
            <button
              type="button"
              className="afr-product-chat-button"
              onClick={() => void messageSeller()}
              disabled={chatBusy}
            >
              <MessageCircle size={19} />
              {chatBusy ? "Opening chat..." : "Chat with seller"}
            </button>

            {isAvailable ? (
              <Link
                to={`/naijatrade/checkout/${product.id}`}
                className="afr-product-buy-button"
              >
                <ShoppingBag size={19} />
                Order with AFRINET Wallet
              </Link>
            ) : (
              <button
                type="button"
                className="afr-product-buy-button disabled"
                disabled
              >
                <ShoppingBag size={19} />
                Currently unavailable
              </button>
            )}
          </div>

          <div className="afr-product-payment-trust">
            <CheckCircle2 size={16} />
            <span>
              Checkout uses your AFRINET Wallet. Review the
              delivery details before confirming payment.
            </span>
          </div>
        </section>
      </div>

      <style>{`
        .afr-product-page {
          color: #f7f2ff;
        }

        .afr-product-back-link {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          margin: 0 0 20px;
          color: #c5b3da;
          font-size: 12px;
          font-weight: 750;
          text-decoration: none;
        }

        .afr-product-layout {
          display: grid;
          grid-template-columns: minmax(0, 1fr);
          gap: 23px;
        }

        .afr-product-main-image {
          position: relative;
          display: grid;
          min-height: 280px;
          max-height: 480px;
          overflow: hidden;
          place-items: center;
          border: 1px solid rgba(177, 133, 237, .18);
          border-radius: 20px;
          background: #1b1428;
        }

        .afr-product-main-image img {
          width: 100%;
          height: 100%;
          min-height: 280px;
          max-height: 480px;
          object-fit: contain;
        }

        .afr-product-image-placeholder {
          display: flex;
          min-height: 280px;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 12px;
          color: #b98aff;
          font-size: 12px;
        }

        .afr-product-approved {
          position: absolute;
          left: 13px;
          bottom: 13px;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 8px 11px;
          border-radius: 30px;
          background: #a8f36a;
          color: #17230e;
          font-size: 10px;
          font-weight: 900;
        }

        .afr-product-image-count {
          margin-top: 9px;
          color: #a99bb9;
          font-size: 10px;
        }

        .afr-product-information {
          padding: 19px;
          border: 1px solid rgba(177, 133, 237, .16);
          border-radius: 20px;
          background: linear-gradient(150deg, #20162c, #120d19);
        }

        .afr-product-category {
          color: #bd91f4;
          font-size: 10px;
          font-weight: 900;
          letter-spacing: 1px;
          text-transform: uppercase;
        }

        .afr-product-information h1 {
          margin: 10px 0;
          color: #fff;
          font-size: clamp(22px, 4vw, 30px);
          line-height: 1.25;
        }

        .afr-product-price {
          margin: 12px 0;
          color: #a8f36a;
          font-size: 27px;
          font-weight: 950;
        }

        .afr-product-status {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 10px;
          margin: 14px 0;
        }

        .afr-product-status > span:first-child {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          font-size: 11px;
          font-weight: 800;
        }

        .afr-product-status .available {
          color: #a8f36a;
        }

        .afr-product-status .unavailable {
          color: #ff929e;
        }

        .afr-product-status-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: currentColor;
        }

        .afr-product-condition {
          padding: 6px 9px;
          border: 1px solid rgba(180, 145, 220, .2);
          border-radius: 20px;
          color: #d4c4e7;
          font-size: 10px;
          text-transform: capitalize;
        }

        .afr-product-divider {
          height: 1px;
          margin: 18px 0;
          background: rgba(255, 255, 255, .08);
        }

        .afr-product-description h3 {
          margin-bottom: 8px;
          font-size: 13px;
        }

        .afr-product-description p {
          color: #b9acc8;
          font-size: 12px;
          line-height: 1.8;
          white-space: pre-line;
        }

        .afr-product-delivery-note {
          display: flex;
          gap: 12px;
          margin-top: 18px;
          padding: 14px;
          border: 1px solid rgba(170, 125, 230, .17);
          border-radius: 13px;
          background: rgba(153, 94, 225, .08);
        }

        .afr-product-delivery-note > svg {
          flex: 0 0 auto;
          color: #c397f2;
        }

        .afr-product-delivery-note strong {
          font-size: 12px;
        }

        .afr-product-delivery-note p {
          margin-top: 5px;
          color: #b9acc8;
          font-size: 11px;
          line-height: 1.6;
        }

        .afr-product-location {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-top: 16px;
          color: #bcaacb;
          font-size: 11px;
        }

        .afr-product-location svg {
          color: #b98aff;
          flex: 0 0 auto;
        }

        .afr-product-seller {
          padding: 14px;
          border: 1px solid rgba(177, 133, 237, .18);
          border-radius: 15px;
          background: rgba(255, 255, 255, .025);
        }

        .afr-product-seller-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          color: #b98aff;
          font-size: 9px;
          font-weight: 900;
          letter-spacing: 1px;
        }

        .afr-product-seller-row {
          display: flex;
          align-items: center;
          gap: 11px;
          margin-top: 14px;
        }

        .afr-product-seller-details {
          display: flex;
          min-width: 0;
          flex: 1;
          flex-direction: column;
          gap: 5px;
        }

        .afr-product-seller-details strong {
          overflow: hidden;
          color: #fff;
          font-size: 13px;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .afr-product-seller-details span {
          color: #a99bb9;
          font-size: 10px;
        }

        .afr-product-store-link {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 8px 10px;
          border: 1px solid rgba(185, 138, 255, .25);
          border-radius: 9px;
          color: #d4b6fa;
          font-size: 10px;
          font-weight: 800;
          text-decoration: none;
        }

        .afr-product-all-listings {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-top: 15px;
          padding-top: 12px;
          border-top: 1px solid rgba(255, 255, 255, .07);
          color: #d7b9ff;
          font-size: 11px;
          font-weight: 750;
          text-decoration: none;
        }

        .afr-product-all-listings svg:last-child {
          margin-left: auto;
        }

        .afr-product-inline-error {
          margin-top: 13px;
          padding: 10px;
          border-radius: 10px;
          background: rgba(255, 95, 115, .1);
          color: #ff9ba7;
          font-size: 11px;
        }

        .afr-product-actions {
          display: grid;
          gap: 10px;
          margin-top: 19px;
        }

        .afr-product-chat-button,
        .afr-product-buy-button {
          display: flex;
          min-height: 49px;
          align-items: center;
          justify-content: center;
          gap: 9px;
          border: 0;
          border-radius: 12px;
          font-size: 12px;
          font-weight: 900;
          text-decoration: none;
          cursor: pointer;
        }

        .afr-product-chat-button {
          border: 1px solid rgba(185, 138, 255, .4);
          background: rgba(153, 94, 225, .13);
          color: #e0c7ff;
        }

        .afr-product-buy-button {
          background: linear-gradient(110deg, #a8f36a, #c1ff8d);
          color: #17230e;
        }

        .afr-product-buy-button.disabled {
          background: #393140;
          color: #9e91a8;
          cursor: not-allowed;
        }

        .afr-product-chat-button:disabled {
          opacity: .65;
          cursor: wait;
        }

        .afr-product-payment-trust {
          display: flex;
          align-items: flex-start;
          gap: 8px;
          margin-top: 13px;
          color: #a99bb9;
          font-size: 10px;
          line-height: 1.6;
        }

        .afr-product-payment-trust svg {
          flex: 0 0 auto;
          color: #a8f36a;
        }

        .afr-product-loading,
        .afr-product-error {
          display: flex;
          min-height: 250px;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 12px;
          text-align: center;
        }

        .afr-product-spinner {
          width: 28px;
          height: 28px;
          border: 3px solid rgba(185, 138, 255, .2);
          border-top-color: #b98aff;
          border-radius: 50%;
          animation: afrProductSpin .8s linear infinite;
        }

        @keyframes afrProductSpin {
          to { transform: rotate(360deg); }
        }

        .afr-product-error-icon {
          color: #b98aff;
        }

        .afr-product-error p {
          max-width: 360px;
          color: #b9acc8;
          font-size: 12px;
        }

        .afr-product-back-button {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          margin-top: 8px;
          padding: 11px 15px;
          border-radius: 10px;
          background: #342044;
          color: #e2caff;
          font-size: 11px;
          font-weight: 800;
          text-decoration: none;
        }

        @media (min-width: 850px) {
          .afr-product-layout {
            grid-template-columns: minmax(0, 1.05fr) minmax(350px, .95fr);
            align-items: start;
            gap: 28px;
          }

          .afr-product-main-image {
            min-height: 450px;
          }

          .afr-product-main-image img {
            min-height: 450px;
          }

          .afr-product-information {
            padding: 25px;
          }

          .afr-product-actions {
            grid-template-columns: 1fr 1.35fr;
          }
        }
      `}</style>
    </main>
  );
}
