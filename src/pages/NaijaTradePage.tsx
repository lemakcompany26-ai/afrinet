
import { useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  MapPin,
  Search,
  ShoppingBag,
  Package,
  RefreshCw,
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

  const visibleProducts = useMemo(() => products, [products]);

  return (
    <main className="marketplace-page">
      <section className="marketplace-hero trade-hero">
        <span className="section-kicker">NAIJATRADE · VERIFIED MARKETPLACE</span>
        <h1>
          Discover good finds.
          <br />
          <span>Shop local.</span>
        </h1>
        <p>
          Explore products from approved Nigerian sellers and businesses.
          Every public listing has passed AFRINET's listing review.
        </p>

        <label className="marketplace-search">
          <Search size={19} />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search products, categories or descriptions..."
            aria-label="Search products"
          />
        </label>
      </section>

      <section className="marketplace-section">
        <div className="section-heading">
          <div>
            <span className="section-kicker">APPROVED SELLER LISTINGS</span>
            <h2>Explore products</h2>
          </div>

          <button
            className="secondary-button"
            type="button"
            onClick={() => setRefreshKey((value) => value + 1)}
            disabled={loading}
          >
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>

        <div className="category-scroller">
          {categories.map((item) => (
            <button
              key={item}
              type="button"
              className={`category-chip ${category === item ? "active" : ""}`}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="result-count">
          {visibleProducts.length} approved products
        </div>

        {loading ? (
          <div className="marketplace-message">
            Loading approved products...
          </div>
        ) : error ? (
          <div className="marketplace-message error-message">
            {error}
          </div>
        ) : visibleProducts.length === 0 ? (
          <div className="marketplace-empty">
            <ShoppingBag size={34} />
            <h3>No approved products available yet</h3>
            <p>
              New seller listings appear here after the store and product
              have passed admin review.
            </p>
          </div>
        ) : (
          <div className="product-grid">
            {visibleProducts.map((product) => (
              <article className="product-card" key={product.id}>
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
                    </div>
                  )}
                  <span className="afr-trade-approved">
                    Verified listing
                  </span>
                </Link>

                <div className="product-info">
                  <span className="section-kicker">
                    {product.category}
                  </span>

                  <h3>{product.title}</h3>

                  <div className="product-price">
                    ₦{Number(product.price).toLocaleString("en-NG")}
                  </div>

                  <div className="product-seller">
                    {product.trade_stores?.store_name || "Approved AFRINET seller"}
                  </div>

                  <div className="listing-location">
                    <MapPin size={14} />
                    {product.trade_stores?.location || "Location not provided"}
                  </div>

                  <div className="afr-trade-stock">
                    {product.stock_quantity > 0
                      ? `${product.stock_quantity} in stock`
                      : "Out of stock"}
                  </div>

                  <Link
                    className="listing-action"
                    to={`/naijatrade/product/${product.id}`}
                  >
                    View product
                    <ArrowUpRight size={16} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <style>{`
        .afr-trade-product-image {
          position: relative;
          display: grid;
          place-items: center;
          height: 190px;
          overflow: hidden;
          background: #1b1428;
        }
        .afr-trade-product-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform .25s ease;
        }
        .product-card:hover .afr-trade-product-image img {
          transform: scale(1.04);
        }
        .afr-trade-placeholder {
          display: grid;
          place-items: center;
          width: 100%;
          height: 100%;
          color: var(--green);
        }
        .afr-trade-approved {
          position: absolute;
          left: 10px;
          bottom: 10px;
          padding: 6px 9px;
          border-radius: 20px;
          color: #14200b;
          background: var(--green);
          font-size: 9px;
          font-weight: 900;
        }
        .afr-trade-stock {
          margin: 10px 0;
          color: var(--green);
          font-size: 10px;
          font-weight: 700;
        }
        .product-seller {
          margin-top: 8px;
          color: #eee7f6;
          font-size: 11px;
        }
        .product-price {
          margin-top: 8px;
          color: var(--green);
          font-size: 17px;
          font-weight: 900;
        }
      `}</style>
    </main>
  );
}
