
import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  MapPin,
  Search,
  ShoppingBag,
  Package,
  RefreshCw,
  Store,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Link } from "react-router-dom";
import { getTradeProducts } from "../lib/trade";
import type { TradeProduct } from "../types/trade";

const categories = [
  "All",
  "Electronics",
  "Fashion",
  "Home",
  "Food",
  "Beauty",
  "Phones",
  "Computers",
  "Automotive",
  "Agriculture",
  "Building materials",
  "Other",
];

const categoryIcons: Record<string, string> = {
  All: "✨",
  Electronics: "🎧",
  Fashion: "👕",
  Home: "🏠",
  Food: "🍎",
  Beauty: "💄",
  Phones: "📱",
  Computers: "💻",
  Automotive: "🚗",
  Agriculture: "🌱",
  "Building materials": "🧱",
  Other: "🛍️",
};

export default function NaijaTradePage() {
  const [products, setProducts] = useState<TradeProduct[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadProducts() {
      setLoading(true);
      setError("");

      try {
        const result = await getTradeProducts(search, category);
        if (active) setProducts(result);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load approved products."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    const timer = window.setTimeout(() => {
      void loadProducts();
    }, 250);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [search, category, refreshKey]);

  return (
    <main className="marketplace-page afr-trade-page">
      <section className="marketplace-hero trade-hero afr-trade-hero">
        <div className="afr-trade-hero-glow" />

        <div className="afr-trade-hero-content">
          <div className="afr-trade-eyebrow">
            <Sparkles size={14} />
            NAIJATRADE MARKETPLACE
          </div>

          <h1>
            Discover great finds.
            <br />
            <span>Shop with confidence.</span>
          </h1>

          <p>
            Explore products from approved Nigerian sellers.
            Find what you need, connect with sellers and pay
            securely through your AFRINET Wallet.
          </p>

          <div className="afr-trade-trust-row">
            <span>
              <ShieldCheck size={15} />
              Approved listings
            </span>
            <span>
              <ShoppingBag size={15} />
              Wallet checkout
            </span>
          </div>

          <label className="marketplace-search afr-trade-search">
            <Search size={20} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search products, brands or categories..."
              aria-label="Search products"
            />
            {search && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearch("")}
              >
                ×
              </button>
            )}
          </label>
        </div>
      </section>

      <section className="marketplace-section afr-trade-section">
        <div className="afr-trade-section-heading">
          <div>
            <span className="section-kicker">SHOP BY CATEGORY</span>
            <h2>Explore categories</h2>
          </div>
          <button
            className="secondary-button afr-trade-refresh"
            type="button"
            onClick={() => setRefreshKey((value) => value + 1)}
            disabled={loading}
            aria-label="Refresh products"
          >
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>

        <div className="category-scroller afr-trade-categories">
          {categories.map((item) => (
            <button
              key={item}
              type="button"
              className={`category-chip afr-trade-category ${
                category === item ? "active" : ""
              }`}
              onClick={() => setCategory(item)}
            >
              <span>{categoryIcons[item]}</span>
              {item}
            </button>
          ))}
        </div>

        <div className="afr-trade-listing-heading">
          <div>
            <span className="section-kicker">
              APPROVED SELLER LISTINGS
            </span>
            <h2>
              {search.trim()
                ? "Search results"
                : category === "All"
                  ? "Popular products"
                  : category}
            </h2>
          </div>

          <span className="afr-trade-result-count">
            {loading ? "Loading..." : `${products.length} products`}
          </span>
        </div>

        {loading ? (
          <div className="marketplace-message afr-trade-loading">
            <div className="afr-trade-loader" />
            Loading products...
          </div>
        ) : error ? (
          <div className="marketplace-message error-message">
            <p>{error}</p>
            <button
              type="button"
              className="secondary-button"
              onClick={() => setRefreshKey((value) => value + 1)}
            >
              <RefreshCw size={15} />
              Try again
            </button>
          </div>
        ) : products.length === 0 ? (
          <div className="marketplace-empty afr-trade-empty">
            <div className="afr-trade-empty-icon">
              <ShoppingBag size={34} />
            </div>
            <h3>No products found</h3>
            <p>
              Try another search or category. Approved seller
              listings will appear here when available.
            </p>
            <button
              type="button"
              className="secondary-button"
              onClick={() => {
                setSearch("");
                setCategory("All");
              }}
            >
              Explore all products
            </button>
          </div>
        ) : (
          <div className="product-grid afr-trade-product-grid">
            {products.map((product) => (
              <article
                className="product-card afr-trade-product-card"
                key={product.id}
              >
                <Link
                  to={`/naijatrade/product/${product.id}`}
                  className="afr-trade-product-image"
                >
                  {product.image_url ? (
                    <img
                      src={product.image_url}
                      alt={product.title}
                      loading="lazy"
                    />
                  ) : (
                    <div className="afr-trade-placeholder">
                      <Package size={42} />
                      <span>Product image unavailable</span>
                    </div>
                  )}

                  <span className="afr-trade-approved">
                    <ShieldCheck size={12} />
                    Approved
                  </span>
                </Link>

                <div className="product-info afr-trade-product-info">
                  <span className="section-kicker afr-trade-product-category">
                    {product.category}
                  </span>

                  <Link
                    to={`/naijatrade/product/${product.id}`}
                    className="afr-trade-product-title"
                  >
                    {product.title}
                  </Link>

                  <div className="product-price afr-trade-price">
                    ₦{Number(product.price).toLocaleString("en-NG")}
                  </div>

                  <Link
                    to={`/naijatrade/seller/${product.seller_id}`}
                    className="afr-trade-seller-link"
                  >
                    <span className="afr-trade-seller-icon">
                      <Store size={13} />
                    </span>
                    <span>
                      {product.trade_stores?.store_name ||
                        "Approved AFRINET seller"}
                    </span>
                    <ArrowUpRight size={13} />
                  </Link>

                  <div className="listing-location afr-trade-location">
                    <MapPin size={13} />
                    <span>
                      {product.trade_stores?.location ||
                        "Location not provided"}
                    </span>
                  </div>

                  <div className="afr-trade-card-footer">
                    <span
                      className={
                        product.stock_quantity > 0
                          ? "afr-trade-in-stock"
                          : "afr-trade-out-stock"
                      }
                    >
                      {product.stock_quantity > 0
                        ? `${product.stock_quantity} in stock`
                        : "Out of stock"}
                    </span>

                    <Link
                      className="afr-trade-view-button"
                      to={`/naijatrade/product/${product.id}`}
                      aria-label={`View ${product.title}`}
                    >
                      View <ArrowUpRight size={15} />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <style>{`
        .afr-trade-page {
          color: #f7f2ff;
        }

        .afr-trade-hero {
          position: relative;
          overflow: hidden;
          isolation: isolate;
          border: 1px solid rgba(169, 116, 255, .2);
          background:
            radial-gradient(ellipse at 85% 5%, rgba(139, 72, 255, .25), transparent 42%),
            linear-gradient(135deg, #1a1028, #0d0915 75%);
          border-radius: 24px;
        }

        .afr-trade-hero-glow {
          position: absolute;
          z-index: -1;
          width: 220px;
          height: 220px;
          right: -75px;
          bottom: -115px;
          border-radius: 50%;
          background: rgba(159, 93, 255, .2);
          filter: blur(35px);
        }

        .afr-trade-hero-content {
          position: relative;
          max-width: 760px;
        }

        .afr-trade-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          color: #c69aff;
          font-size: 10px;
          font-weight: 900;
          letter-spacing: 1.4px;
        }

        .afr-trade-hero h1 {
          margin-top: 18px;
          line-height: 1.12;
          letter-spacing: -1.5px;
        }

        .afr-trade-hero h1 span {
          color: #b78aff;
        }

        .afr-trade-hero p {
          max-width: 560px;
          color: #c4b8d2;
          line-height: 1.7;
        }

        .afr-trade-trust-row {
          display: flex;
          flex-wrap: wrap;
          gap: 16px;
          margin: 18px 0;
        }

        .afr-trade-trust-row span {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: #d8c9ec;
          font-size: 11px;
          font-weight: 700;
        }

        .afr-trade-trust-row svg {
          color: #a8f36a;
        }

        .afr-trade-search {
          max-width: 650px;
          border: 1px solid rgba(190, 151, 255, .24);
          background: #21162f;
          border-radius: 14px;
        }

        .afr-trade-search input {
          color: #fff;
        }

        .afr-trade-search input::placeholder {
          color: #9f91ae;
        }

        .afr-trade-search button {
          border: 0;
          background: transparent;
          color: #d8c9ec;
          font-size: 23px;
          cursor: pointer;
        }

        .afr-trade-section {
          margin-top: 26px;
        }

        .afr-trade-section-heading,
        .afr-trade-listing-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }

        .afr-trade-section-heading h2,
        .afr-trade-listing-heading h2 {
          margin-top: 5px;
        }

        .afr-trade-refresh {
          display: inline-flex;
          align-items: center;
          gap: 7px;
        }

        .afr-trade-categories {
          display: flex;
          gap: 9px;
          overflow-x: auto;
          padding: 15px 0 20px;
          scrollbar-width: none;
        }

        .afr-trade-categories::-webkit-scrollbar {
          display: none;
        }

        .afr-trade-category {
          flex: 0 0 auto;
          display: inline-flex;
          align-items: center;
          gap: 7px;
          border: 1px solid rgba(177, 133, 237, .18);
          background: #191222;
          color: #d7cce4;
          border-radius: 12px;
          padding: 10px 13px;
          font-size: 11px;
          font-weight: 750;
        }

        .afr-trade-category.active {
          color: #fff;
          border-color: #9c65e8;
          background: linear-gradient(135deg, #6633a3, #40205e);
          box-shadow: 0 5px 18px rgba(129, 73, 194, .18);
        }

        .afr-trade-category span {
          font-size: 15px;
        }

        .afr-trade-listing-heading {
          margin: 9px 0 15px;
        }

        .afr-trade-result-count {
          color: #a99bb9;
          font-size: 11px;
          white-space: nowrap;
        }

        .afr-trade-product-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 12px;
        }

        .afr-trade-product-card {
          min-width: 0;
          overflow: hidden;
          border: 1px solid rgba(175, 130, 230, .16);
          border-radius: 16px;
          background: linear-gradient(160deg, #21172d, #130e1b);
          box-shadow: 0 8px 24px rgba(0, 0, 0, .13);
        }

        .afr-trade-product-image {
          position: relative;
          display: grid;
          place-items: center;
          height: 160px;
          overflow: hidden;
          background: #1b1428;
        }

        .afr-trade-product-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform .25s ease;
        }

        .afr-trade-product-card:hover .afr-trade-product-image img {
          transform: scale(1.04);
        }

        .afr-trade-placeholder {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 8px;
          width: 100%;
          height: 100%;
          color: #a78acb;
          font-size: 10px;
        }

        .afr-trade-approved {
          position: absolute;
          left: 8px;
          bottom: 8px;
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 6px 8px;
          border-radius: 20px;
          color: #17230e;
          background: #a8f36a;
          font-size: 9px;
          font-weight: 900;
        }

        .afr-trade-product-info {
          padding: 11px;
        }

        .afr-trade-product-category {
          color: #b58be8;
          font-size: 9px;
        }

        .afr-trade-product-title {
          display: -webkit-box;
          min-height: 36px;
          margin-top: 7px;
          overflow: hidden;
          color: #f7f2ff;
          font-size: 12px;
          font-weight: 750;
          line-height: 1.45;
          text-decoration: none;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
        }

        .afr-trade-price {
          margin-top: 8px;
          color: #a8f36a;
          font-size: 17px;
          font-weight: 950;
        }

        .afr-trade-seller-link {
          display: flex;
          align-items: center;
          gap: 6px;
          margin-top: 10px;
          color: #d8c5f0;
          font-size: 10px;
          font-weight: 700;
          text-decoration: none;
        }

        .afr-trade-seller-link > span:nth-child(2) {
          min-width: 0;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .afr-trade-seller-link > svg {
          flex: 0 0 auto;
          margin-left: auto;
          color: #b98aff;
        }

        .afr-trade-seller-icon {
          display: grid;
          flex: 0 0 23px;
          width: 23px;
          height: 23px;
          place-items: center;
          border-radius: 8px;
          color: #c99cff;
          background: rgba(160, 100, 230, .16);
        }

        .afr-trade-location {
          display: flex;
          align-items: center;
          gap: 5px;
          margin-top: 8px;
          color: #a99bb9;
          font-size: 10px;
        }

        .afr-trade-location span {
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .afr-trade-card-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 7px;
          margin-top: 12px;
          padding-top: 10px;
          border-top: 1px solid rgba(255, 255, 255, .07);
        }

        .afr-trade-in-stock,
        .afr-trade-out-stock {
          font-size: 9px;
          font-weight: 800;
        }

        .afr-trade-in-stock {
          color: #a8f36a;
        }

        .afr-trade-out-stock {
          color: #ff8e9a;
        }

        .afr-trade-view-button {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          color: #d5b4ff;
          font-size: 10px;
          font-weight: 850;
          text-decoration: none;
        }

        .afr-trade-loading {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          min-height: 150px;
          color: #c7b4dc;
        }

        .afr-trade-loader {
          width: 19px;
          height: 19px;
          border: 2px solid rgba(185, 138, 255, .25);
          border-top-color: #b98aff;
          border-radius: 50%;
          animation: afrTradeSpin .8s linear infinite;
        }

        @keyframes afrTradeSpin {
          to { transform: rotate(360deg); }
        }

        .afr-trade-empty {
          padding: 35px 18px;
        }

        .afr-trade-empty-icon {
          display: grid;
          width: 65px;
          height: 65px;
          margin: 0 auto 12px;
          place-items: center;
          border-radius: 20px;
          color: #c99cff;
          background: rgba(160, 100, 230, .14);
        }

        .afr-trade-empty p {
          max-width: 360px;
          margin: 8px auto 16px;
          color: #a99bb9;
          font-size: 12px;
          line-height: 1.6;
        }

        @media (min-width: 700px) {
          .afr-trade-product-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
            gap: 16px;
          }

          .afr-trade-product-image {
            height: 205px;
          }

          .afr-trade-product-info {
            padding: 14px;
          }
        }

        @media (min-width: 1050px) {
          .afr-trade-product-grid {
            grid-template-columns: repeat(4, minmax(0, 1fr));
          }
        }

        @media (max-width: 420px) {
          .afr-trade-product-image {
            height: 135px;
          }

          .afr-trade-product-info {
            padding: 9px;
          }

          .afr-trade-price {
            font-size: 15px;
          }
        }
      `}</style>
    </main>
  );
}
