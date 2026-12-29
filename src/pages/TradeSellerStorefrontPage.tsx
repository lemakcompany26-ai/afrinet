
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  MapPin,
  MessageCircle,
  Package,
  ShoppingBag,
  BadgeCheck,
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

    getTradeSeller(sellerId)
      .then((result) => {
        if (active) setStore(result);
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load seller."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [sellerId]);

  async function openChat() {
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
        <p>Opening seller storefront...</p>
      </main>
    );
  }

  if (!store) {
    return (
      <main className="marketplace-page">
        <div className="marketplace-empty">
          <h2>Seller storefront unavailable</h2>
          <p>{error || "This seller is not currently published."}</p>
          <Link to="/naijatrade">Back to NaijaTrade</Link>
        </div>
      </main>
    );
  }

  const seller = store.seller_profile;

  return (
    <main className="marketplace-page afr-seller-page">
      <Link to="/naijatrade" className="afr-seller-back">
        <ArrowLeft size={16} /> Back to NaijaTrade
      </Link>

      <section className="afr-seller-hero">
        <div className="afr-seller-brand">
          <OnlineAvatar
            userId={store.owner_id}
            avatarUrl={seller?.avatar_url || store.logo_url}
            displayName={seller?.display_name || store.store_name}
            size={76}
          />

          <div>
            <span className="section-kicker">
              SELLER STOREFRONT
            </span>

            <h1>{store.store_name}</h1>

            <p>
              {seller?.display_name || "AFRINET seller"}
              {seller?.username ? " · @" + seller.username : ""}
            </p>

            <span className="afr-seller-verified">
              <BadgeCheck size={14} />
              Admin-approved store
            </span>
          </div>
        </div>

        <div className="afr-seller-online">
          <OnlineDot userId={store.owner_id} />
          Online when connected to AFRINET
        </div>

        <p className="afr-seller-bio">
          {store.description ||
            seller?.bio ||
            "Welcome to our store. Browse our approved products below."}
        </p>

        <div className="afr-seller-meta">
          <span>
            <MapPin size={15} />
            {store.location || seller?.location || "Location not provided"}
          </span>

          {store.phone && <span>{store.phone}</span>}

          <span>
            <Package size={15} />
            {store.products?.length || 0} products
          </span>
        </div>

        {error && <p className="social-message">{error}</p>}

        <button
          className="afr-seller-chat"
          onClick={() => void openChat()}
          disabled={chatBusy}
        >
          <MessageCircle size={18} />
          {chatBusy ? "Opening chat..." : "Chat with seller"}
        </button>
      </section>

      <section className="marketplace-section">
        <div className="section-heading">
          <div>
            <span className="section-kicker">STORE CATALOGUE</span>
            <h2>Products from {store.store_name}</h2>
          </div>
        </div>

        {store.products?.length ? (
          <div className="afr-seller-products">
            {store.products.map((product) => {
              const image =
                product.image_urls?.[0] || product.image_url;

              return (
                <article key={product.id}>
                  <Link
                    to={"/naijatrade/product/" + product.id}
                    className="afr-seller-product-img"
                  >
                    {image ? (
                      <img src={image} alt={product.title} />
                    ) : (
                      <Package size={34} />
                    )}
                  </Link>

                  <div>
                    <small>{product.category}</small>
                    <h3>{product.title}</h3>

                    <b>
                      ₦{Number(product.price).toLocaleString("en-NG")}
                    </b>

                    <span>{product.stock_quantity} in stock</span>

                    <Link
                      className="afr-seller-buy"
                      to={"/naijatrade/checkout/" + product.id}
                    >
                      <ShoppingBag size={14} />
                      Buy now
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="marketplace-empty">
            <h3>No published products yet</h3>
          </div>
        )}
      </section>

      <style>{`
        .afr-seller-back {
          display:flex;
          gap:7px;
          align-items:center;
          color:#c4b5fd;
          text-decoration:none;
          margin:8px 0 17px;
        }
        .afr-seller-hero {
          padding:22px;
          border:1px solid #7651ad66;
          border-radius:23px;
          background:linear-gradient(145deg,#21152f,#100b19);
        }
        .afr-seller-brand {
          display:flex;
          gap:14px;
          align-items:center;
        }
        .afr-seller-brand h1 {
          font-size:clamp(23px,5vw,34px);
          color:#fff;
          margin:4px 0;
        }
        .afr-seller-brand p {color:#c5b8d4;margin:0;font-size:12px}
        .afr-seller-verified {
          display:inline-flex;
          gap:5px;
          align-items:center;
          color:#bef264;
          font-size:10px;
          margin-top:8px;
        }
        .afr-seller-online {
          display:flex;
          align-items:center;
          gap:7px;
          color:#a3e635;
          font-size:11px;
          margin-top:17px;
        }
        .afr-seller-bio {
          color:#d5cbe1;
          line-height:1.6;
          font-size:13px;
        }
        .afr-seller-meta {
          display:flex;
          gap:12px;
          flex-wrap:wrap;
          color:#b8adc7;
          font-size:11px;
        }
        .afr-seller-meta span {
          display:flex;
          align-items:center;
          gap:5px;
        }
        .afr-seller-chat {
          display:flex;
          width:100%;
          justify-content:center;
          align-items:center;
          gap:8px;
          margin-top:17px;
          padding:13px;
          border:0;
          border-radius:13px;
          background:linear-gradient(100deg,#a3e635,#bef264);
          color:#17210a;
          font-weight:900;
        }
        .afr-seller-products {
          display:grid;
          grid-template-columns:repeat(2,minmax(0,1fr));
          gap:12px;
        }
        .afr-seller-products article {
          overflow:hidden;
          border:1px solid #7651ad55;
          border-radius:16px;
          background:#191122;
        }
        .afr-seller-product-img {
          height:145px;
          display:grid;
          place-items:center;
          background:#21172f;
          color:#a3e635;
        }
        .afr-seller-product-img img {
          width:100%;
          height:100%;
          object-fit:cover;
        }
        .afr-seller-products article>div {padding:10px}
        .afr-seller-products small {color:#c4b5fd;font-size:9px}
        .afr-seller-products h3 {font-size:13px;color:#fff;margin:5px 0}
        .afr-seller-products b {
          display:block;
          color:#a3e635;
          font-size:15px;
        }
        .afr-seller-products span {
          display:block;
          color:#b8adc7;
          font-size:10px;
          margin:5px 0;
        }
        .afr-seller-buy {
          display:flex;
          justify-content:center;
          align-items:center;
          gap:5px;
          background:#382451;
          color:#fff;
          text-decoration:none;
          border-radius:9px;
          padding:9px;
          font-size:10px;
          font-weight:800;
        }
      `}</style>
    </main>
  );
}
