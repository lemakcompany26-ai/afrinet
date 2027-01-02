
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BadgeCheck,
  MapPin,
  MessageCircle,
  Package,
  ShoppingBag,
  Store,
} from "lucide-react";

import { getTradeSeller } from "../lib/trade";
import { getOrCreateConversation } from "../lib/social";
import {
  OnlineAvatar,
  OnlineDot,
} from "../components/OnlinePresenceProvider";
import type { TradeStore } from "../types/trade";

export default function TradeSellerStorefrontPage() {
  const { sellerId = "" } = useParams();
  const navigate = useNavigate();

  const [store, setStore] = useState<TradeStore | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [chatBusy, setChatBusy] = useState(false);

  useEffect(() => {
    let active = true;

    if (!sellerId) {
      setError("Seller information is missing.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    getTradeSeller(sellerId)
      .then((result) => {
        if (active) setStore(result);
      })
      .catch((err) => {
        if (!active) return;

        setStore(null);
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load this seller's storefront."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [sellerId]);

  async function openChat() {
    if (!sellerId || chatBusy) return;

    setChatBusy(true);
    setError("");

    try {
      const conversation = await getOrCreateConversation(
        sellerId,
        "trade_store",
        store?.id ?? null
      );

      navigate("/messages/" + conversation.id);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Unable to open chat.";

      if (
        message.toLowerCase().includes("sign in") ||
        message.toLowerCase().includes("authentication")
      ) {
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
      <main className="marketplace-page afr-store-page">
        <div className="afr-store-loading">
          <div className="afr-store-spinner" />
          <p>Opening seller storefront...</p>
        </div>

        <style>{storeStyles}</style>
      </main>
    );
  }

  if (!store) {
    return (
      <main className="marketplace-page afr-store-page">
        <Link to="/naijatrade" className="afr-store-back">
          <ArrowLeft size={17} />
          Back to NaijaTrade
        </Link>

        <div className="afr-store-empty">
          <Store size={38} />
          <h2>Storefront unavailable</h2>
          <p>
            {error ||
              "This seller's storefront is not currently available."}
          </p>
          <Link to="/naijatrade" className="afr-store-primary">
            Explore products
          </Link>
        </div>

        <style>{storeStyles}</style>
      </main>
    );
  }

  const seller = store.seller_profile;
  const products = store.products ?? [];

  return (
    <main className="marketplace-page afr-store-page">
      <Link to="/naijatrade" className="afr-store-back">
        <ArrowLeft size={17} />
        Back to NaijaTrade
      </Link>

      <section className="afr-store-hero">
        <div className="afr-store-cover">
          <div className="afr-store-brand">
            <OnlineAvatar
              userId={store.owner_id}
              avatarUrl={seller?.avatar_url || store.logo_url}
              displayName={
                seller?.display_name || store.store_name
              }
              size={78}
            />

            <div className="afr-store-heading">
              <span className="afr-store-kicker">
                SELLER STOREFRONT
              </span>

              <h1>{store.store_name}</h1>

              <p>
                {seller?.display_name || "AFRINET seller"}
                {seller?.username
                  ? " · @" + seller.username
                  : ""}
              </p>

              <span className="afr-store-approved">
                <BadgeCheck size={15} />
                Verified store
              </span>
            </div>
          </div>

          <div className="afr-store-online">
            <OnlineDot userId={store.owner_id} />
            Seller availability
          </div>

          <p className="afr-store-description">
            {store.description ||
              seller?.bio ||
              "Welcome to our store. Browse our available products and contact us if you need more information."}
          </p>

          <div className="afr-store-information">
            <span>
              <MapPin size={15} />
              {store.location ||
                seller?.location ||
                "Location not provided"}
            </span>

            {store.phone && (
              <span>{store.phone}</span>
            )}

            <span>
              <Package size={15} />
              {products.length} available products
            </span>
          </div>

          {error && (
            <div className="afr-store-error">
              {error}
            </div>
          )}

          <button
            type="button"
            className="afr-store-chat"
            onClick={() => void openChat()}
            disabled={chatBusy}
          >
            <MessageCircle size={19} />
            {chatBusy ? "Opening conversation..." : "Chat with seller"}
          </button>
        </div>
      </section>

      <section className="afr-store-catalogue">
        <div className="afr-store-section-heading">
          <div>
            <span className="afr-store-kicker">
              STORE CATALOGUE
            </span>
            <h2>Explore this seller's products</h2>
            <p>
              Browse available products and view their details.
            </p>
          </div>

          <span className="afr-store-count">
            {products.length} items
          </span>
        </div>

        {products.length > 0 ? (
          <div className="afr-store-products">
            {products.map((product) => {
              const image =
                product.image_urls?.[0] ||
                product.image_url;

              const price = Number(product.price);

              return (
                <article
                  className="afr-store-product"
                  key={product.id}
                >
                  <Link
                    to={"/naijatrade/product/" + product.id}
                    className="afr-store-product-image"
                  >
                    {image ? (
                      <img
                        src={image}
                        alt={product.title}
                        loading="lazy"
                      />
                    ) : (
                      <Package size={38} />
                    )}

                    <span className="afr-store-product-condition">
                      {product.condition || "Product"}
                    </span>
                  </Link>

                  <div className="afr-store-product-content">
                    <span className="afr-store-product-category">
                      {product.category || "General"}
                    </span>

                    <Link
                      to={"/naijatrade/product/" + product.id}
                      className="afr-store-product-title"
                    >
                      {product.title}
                    </Link>

                    <strong className="afr-store-product-price">
                      ₦
                      {Number.isFinite(price)
                        ? price.toLocaleString("en-NG")
                        : "—"}
                    </strong>

                    <span className="afr-store-stock">
                      <span className="afr-store-stock-dot" />
                      {product.stock_quantity} available
                    </span>

                    <Link
                      to={"/naijatrade/product/" + product.id}
                      className="afr-store-buy"
                    >
                      <ShoppingBag size={15} />
                      View product
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="afr-store-empty">
            <Package size={38} />
            <h3>No available products yet</h3>
            <p>
              This seller has not published any available products.
              Please check again later.
            </p>
          </div>
        )}
      </section>

      <style>{storeStyles}</style>
    </main>
  );
}

const storeStyles = `
.afr-store-page {
  color: #fff;
  padding-bottom: 35px;
}

.afr-store-back {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: #c4b5fd;
  text-decoration: none;
  font-size: 13px;
  font-weight: 700;
  margin: 8px 0 18px;
}

.afr-store-hero {
  width: 100%;
}

.afr-store-cover {
  padding: 22px;
  border: 1px solid #7651ad66;
  border-radius: 24px;
  background:
    radial-gradient(circle at 90% 5%, #7040a044, transparent 35%),
    linear-gradient(145deg, #241633, #100b19 75%);
  box-shadow: 0 15px 40px #0003;
}

.afr-store-brand {
  display: flex;
  align-items: center;
  gap: 15px;
  min-width: 0;
}

.afr-store-heading {
  min-width: 0;
}

.afr-store-heading h1 {
  color: #fff;
  font-size: clamp(22px, 5vw, 34px);
  font-weight: 900;
  overflow-wrap: anywhere;
  margin: 5px 0;
}

.afr-store-heading p {
  color: #c5b8d4;
  font-size: 12px;
  margin: 0;
}

.afr-store-kicker {
  color: #c4b5fd;
  font-size: 9px;
  font-weight: 900;
  letter-spacing: 1.5px;
}

.afr-store-approved {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: #bef264;
  font-size: 10px;
  font-weight: 800;
  margin-top: 8px;
}

.afr-store-online {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #a3e635;
  font-size: 11px;
  margin-top: 20px;
}

.afr-store-description {
  color: #d5cbe1;
  line-height: 1.7;
  font-size: 13px;
  margin: 15px 0;
}

.afr-store-information {
  display: flex;
  flex-wrap: wrap;
  gap: 12px 18px;
  color: #b8adc7;
  font-size: 11px;
}

.afr-store-information span {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.afr-store-chat {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  margin-top: 20px;
  padding: 14px;
  border: 0;
  border-radius: 14px;
  background: linear-gradient(100deg, #a3e635, #d9f99d);
  color: #17210a;
  font-size: 13px;
  font-weight: 900;
  cursor: pointer;
}

.afr-store-chat:disabled {
  opacity: .65;
  cursor: wait;
}

.afr-store-catalogue {
  margin-top: 30px;
}

.afr-store-section-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 17px;
}

.afr-store-section-heading h2 {
  color: #fff;
  font-size: clamp(18px, 4vw, 24px);
  font-weight: 900;
  margin: 5px 0;
}

.afr-store-section-heading p {
  color: #a99bb8;
  font-size: 11px;
  margin: 0;
}

.afr-store-count {
  flex-shrink: 0;
  padding: 7px 10px;
  border: 1px solid #7651ad66;
  border-radius: 20px;
  background: #21152f;
  color: #d8c5fa;
  font-size: 10px;
  font-weight: 800;
}

.afr-store-products {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.afr-store-product {
  min-width: 0;
  overflow: hidden;
  border: 1px solid #7651ad55;
  border-radius: 17px;
  background: linear-gradient(160deg, #21152f, #15101d);
}

.afr-store-product-image {
  position: relative;
  height: 145px;
  display: grid;
  place-items: center;
  overflow: hidden;
  background: #2a1b3b;
  color: #a3e635;
  text-decoration: none;
}

.afr-store-product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.afr-store-product-condition {
  position: absolute;
  left: 8px;
  bottom: 8px;
  padding: 5px 8px;
  border-radius: 20px;
  background: #100b19dd;
  color: #e9ddff;
  font-size: 9px;
  font-weight: 800;
  text-transform: capitalize;
}

.afr-store-product-content {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding: 11px;
}

.afr-store-product-category {
  color: #c4b5fd;
  font-size: 9px;
  text-transform: uppercase;
  letter-spacing: .5px;
}

.afr-store-product-title {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: 34px;
  margin: 6px 0;
  color: #fff;
  font-size: 12px;
  font-weight: 800;
  line-height: 1.4;
  text-decoration: none;
}

.afr-store-product-price {
  color: #a3e635;
  font-size: 16px;
  font-weight: 900;
  margin-top: 3px;
}

.afr-store-stock {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #b8adc7;
  font-size: 10px;
  margin: 8px 0 11px;
}

.afr-store-stock-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #a3e635;
}

.afr-store-buy {
  display: flex;
  width: 100%;
  align-items: center;
  justify-content: center;
  gap: 7px;
  padding: 10px 7px;
  border-radius: 10px;
  background: linear-gradient(100deg, #493064, #352149);
  color: #fff;
  font-size: 10px;
  font-weight: 900;
  text-decoration: none;
}

.afr-store-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  gap: 10px;
  padding: 35px 18px;
  border: 1px dashed #7651ad88;
  border-radius: 18px;
  background: #1b1227;
  color: #c4b5fd;
}

.afr-store-empty h2,
.afr-store-empty h3 {
  color: #fff;
  margin: 0;
}

.afr-store-empty p {
  color: #b8adc7;
  font-size: 12px;
  line-height: 1.6;
  margin: 0;
}

.afr-store-primary {
  padding: 11px 17px;
  border-radius: 11px;
  background: #a3e635;
  color: #17210a;
  font-size: 12px;
  font-weight: 900;
  text-decoration: none;
  margin-top: 8px;
}

.afr-store-error {
  color: #fca5a5;
  font-size: 12px;
  margin-top: 12px;
}

.afr-store-loading {
  min-height: 220px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  color: #c4b5fd;
  font-size: 13px;
}

.afr-store-spinner {
  width: 28px;
  height: 28px;
  border: 3px solid #7651ad55;
  border-top-color: #a3e635;
  border-radius: 50%;
  animation: afr-store-spin .8s linear infinite;
}

@keyframes afr-store-spin {
  to { transform: rotate(360deg); }
}

@media (min-width: 650px) {
  .afr-store-products {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 16px;
  }

  .afr-store-product-image {
    height: 190px;
  }
}

@media (min-width: 1000px) {
  .afr-store-products {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}
`;
