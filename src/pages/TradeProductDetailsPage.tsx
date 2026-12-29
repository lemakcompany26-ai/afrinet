import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  MapPin,
  Package,
  ShoppingBag,
  MessageCircle,
} from "lucide-react";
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

    getTradeProduct(id)
      .then((item) => {
        if (active) setProduct(item);
      })
      .catch((err) => {
        if (active) setError(err.message || "Product could not be loaded.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  async function messageSeller() {
    if (!product) return;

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
        err instanceof Error ? err.message : "Could not open seller chat.";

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
      <main className="marketplace-page">
        <p>Loading product...</p>
      </main>
    );
  }

  if (error && !product) {
    return (
      <main className="marketplace-page">
        <p className="trade-error">{error}</p>
        <Link to="/naijatrade">Back to marketplace</Link>
      </main>
    );
  }

  if (!product) return null;

  return (
    <main className="marketplace-page trade-details-page">
      <Link to="/naijatrade" className="trade-back-link">
        ← Back to products
      </Link>

      <div className="trade-details-layout">
        <div className="trade-details-image">
          {product.image_url ? (
            <img src={product.image_url} alt={product.title} />
          ) : (
            <Package size={60} />
          )}
        </div>

        <section className="trade-details-info">
          <span className="marketplace-eyebrow">{product.category}</span>
          <h1>{product.title}</h1>
          <h2>₦{Number(product.price).toLocaleString("en-NG")}</h2>

          <p>
            {product.description ||
              "Contact the seller for more product information."}
          </p>

          <div className="trade-product-meta">
            <span>
              <Package size={16} /> {product.stock_quantity} in stock
            </span>
            {product.trade_stores?.location && (
              <span>
                <MapPin size={16} /> {product.trade_stores.location}
              </span>
            )}
          </div>

          <div className="afr-seller-contact">
            <OnlineAvatar
              userId={product.seller_id}
              name={product.trade_stores?.store_name || "Seller"}
              size={45}
            />
            <div>
              <span>Sold by</span>
              <strong>
                {product.trade_stores?.store_name ?? "AFRINET seller"}
              </strong>
            </div>
          </div>

          {error && <p className="social-message">{error}</p>}

          <button
            className="afr-message-seller-button"
            type="button"
            onClick={() => void messageSeller()}
            disabled={chatBusy}
          >
            <MessageCircle size={18} />
            {chatBusy ? "Opening chat..." : "Message seller"}
          </button>

          {product.stock_quantity > 0 ? (
            <Link
              className="trade-buy-button"
              to={`/naijatrade/checkout/${product.id}`}
            >
              <ShoppingBag size={18} /> Order this product
            </Link>
          ) : (
            <p className="trade-error">Currently out of stock.</p>
          )}
        </section>
      </div>
    </main>
  );
}
