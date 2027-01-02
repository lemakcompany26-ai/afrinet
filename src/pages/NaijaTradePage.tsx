
import { useEffect, useState } from "react";
import {
  ArrowRight, ArrowUpRight, MapPin, Search, ShoppingBag,
  Package, RefreshCw, Store, ShieldCheck, Sparkles,
  Heart, SlidersHorizontal, Truck,
} from "lucide-react";
import { Link } from "react-router-dom";
import { getTradeProducts } from "../lib/trade";
import type { TradeProduct } from "../types/trade";

const categories = [
  { name: "All", icon: "✨" },
  { name: "Electronics", icon: "🎧" },
  { name: "Fashion", icon: "👕" },
  { name: "Home", icon: "🏠" },
  { name: "Food", icon: "🍎" },
  { name: "Beauty", icon: "💄" },
  { name: "Phones", icon: "📱" },
  { name: "Computers", icon: "💻" },
  { name: "Automotive", icon: "🚗" },
  { name: "Agriculture", icon: "🌱" },
  { name: "Building materials", icon: "🧱" },
  { name: "Other", icon: "🛍️" },
];

const money = (value: number) =>
  `₦${Number(value || 0).toLocaleString("en-NG")}`;

export default function NaijaTradePage() {
  const [products, setProducts] = useState<TradeProduct[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;

    async function load() {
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
              : "Unable to load products."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    const timer = window.setTimeout(() => void load(), 250);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [search, category, refreshKey]);

  return (
    <main className="nt-page">
      <style>{`
        .nt-page {
          width:100%;
          max-width:1250px;
          margin:auto;
          padding:4px 0 100px;
          color:#f7f2ff;
        }
        .nt-topline {
          display:flex;
          justify-content:space-between;
          align-items:center;
          gap:12px;
          margin-bottom:17px;
        }
        .nt-brand {
          display:flex;
          align-items:center;
          gap:10px;
        }
        .nt-brand-icon {
          width:42px;height:42px;
          display:grid;place-items:center;
          border-radius:14px;
          background:linear-gradient(145deg,#9b63ed,#51258a);
          color:white;
          box-shadow:0 8px 22px #874bd533;
        }
        .nt-brand strong {display:block;font-size:17px;letter-spacing:-.5px}
        .nt-brand small {display:block;color:#9d90ad;font-size:10px;margin-top:3px}
        .nt-top-action {
          display:flex;align-items:center;gap:7px;
          border:1px solid #49345e;border-radius:12px;
          padding:10px 12px;background:#1b1325;
          color:#e9dcf8;font-size:11px;font-weight:800;
          text-decoration:none;
        }
        .nt-hero {
          position:relative;overflow:hidden;
          display:grid;grid-template-columns:1.15fr .85fr;
          align-items:center;gap:20px;
          min-height:265px;padding:clamp(20px,4vw,36px);
          border:1px solid #68448b;border-radius:23px;
          background:
            radial-gradient(circle at 85% 20%,#9a5ae94d,transparent 35%),
            linear-gradient(135deg,#29183d,#110b19 75%);
        }
        .nt-hero:after {
          content:"";position:absolute;width:220px;height:220px;
          right:-90px;bottom:-120px;border-radius:50%;
          background:#9c5be855;filter:blur(30px);
        }
        .nt-kicker {
          display:inline-flex;align-items:center;gap:7px;
          color:#c89cff;font-size:10px;font-weight:900;
          letter-spacing:1.4px;
        }
        .nt-hero h1 {
          margin:13px 0 10px;color:white;
          font-size:clamp(29px,5vw,49px);
          line-height:1.08;letter-spacing:-1.7px;
          font-weight:950;
        }
        .nt-hero h1 span {color:#c4f66a}
        .nt-hero p {
          max-width:470px;color:#c7b9d5;
          font-size:12px;line-height:1.7;
        }
        .nt-search {
          display:flex;align-items:center;gap:10px;
          max-width:530px;min-height:49px;
          margin-top:19px;padding:0 13px;
          border:1px solid #79579b;border-radius:13px;
          background:#100b18;color:#b99bdd;
        }
        .nt-search input {
          flex:1;min-width:0;border:0;outline:0;
          background:transparent;color:white;font-size:12px;
        }
        .nt-search input::placeholder {color:#897b98}
        .nt-search button {
          border:0;background:transparent;color:#d6c4eb;
          cursor:pointer;
        }
        .nt-hero-art {
          position:relative;min-height:210px;
          display:grid;place-items:center;
        }
        .nt-art-circle {
          width:175px;height:175px;border-radius:50%;
          display:grid;place-items:center;
          border:1px solid #a77cce;
          background:linear-gradient(145deg,#533477,#20142e);
          box-shadow:0 0 65px #8d4bc944;
          color:#c4f66a;
        }
        .nt-art-tag {
          position:absolute;display:flex;align-items:center;gap:7px;
          padding:10px 12px;border:1px solid #73548d;
          border-radius:12px;background:#21152e;
          color:#eee1ff;font-size:10px;font-weight:850;
          box-shadow:0 8px 24px #0005;
        }
        .nt-art-tag.one {top:8px;left:0}
        .nt-art-tag.two {right:0;top:48px}
        .nt-art-tag.three {bottom:10px;left:12%}
        .nt-benefits {
          display:grid;grid-template-columns:repeat(3,1fr);
          gap:9px;margin:15px 0 24px;
        }
        .nt-benefit {
          display:flex;align-items:center;gap:9px;
          min-width:0;padding:12px;
          border:1px solid #382747;border-radius:13px;
          background:#171020;
        }
        .nt-benefit-icon {
          flex:0 0 32px;width:32px;height:32px;
          display:grid;place-items:center;
          border-radius:10px;background:#302044;color:#c4f66a;
        }
        .nt-benefit strong {display:block;font-size:10px;color:#f2e9fc}
        .nt-benefit small {display:block;margin-top:3px;color:#988ba7;font-size:9px}
        .nt-section-head {
          display:flex;align-items:center;justify-content:space-between;
          gap:12px;margin:23px 0 13px;
        }
        .nt-section-head h2 {margin:4px 0 0;font-size:20px}
        .nt-section-head small {color:#a99bb9;font-size:10px}
        .nt-refresh {
          display:flex;align-items:center;gap:6px;
          border:1px solid #4d3862;border-radius:10px;
          background:#21172e;color:#e4d4f4;
          padding:9px 11px;font-size:10px;font-weight:800;
        }
        .nt-categories {
          display:flex;gap:9px;overflow-x:auto;
          padding:2px 0 13px;scrollbar-width:none;
        }
        .nt-categories::-webkit-scrollbar {display:none}
        .nt-category {
          flex:0 0 auto;display:flex;align-items:center;gap:7px;
          padding:10px 13px;border:1px solid #49365c;
          border-radius:12px;background:#191222;
          color:#d8cbe5;font-size:10px;font-weight:800;
        }
        .nt-category.active {
          border-color:#a477df;
          background:linear-gradient(135deg,#7041a4,#402357);
          color:white;
        }
        .nt-category span {font-size:15px}
        .nt-grid {
          display:grid;grid-template-columns:repeat(2,minmax(0,1fr));
          gap:12px;
        }
        .nt-card {
          min-width:0;overflow:hidden;
          border:1px solid #3f2d52;border-radius:16px;
          background:linear-gradient(155deg,#21172d,#130e1b);
          transition:transform .2s,border-color .2s;
        }
        .nt-card:hover {transform:translateY(-2px);border-color:#9166bc}
        .nt-image {
          position:relative;display:grid;place-items:center;
          height:clamp(135px,22vw,205px);
          overflow:hidden;background:#21172e;
          text-decoration:none;
        }
        .nt-image img {width:100%;height:100%;object-fit:cover}
        .nt-image-placeholder {
          display:grid;place-items:center;gap:8px;
          color:#ad8bcf;font-size:10px;
        }
        .nt-approved {
          position:absolute;left:8px;bottom:8px;
          display:flex;align-items:center;gap:4px;
          padding:6px 8px;border-radius:20px;
          background:#c4f66a;color:#17230e;
          font-size:9px;font-weight:950;
        }
        .nt-card-body {padding:11px}
        .nt-card-category {
          color:#b68cde;font-size:9px;font-weight:850;
          text-transform:uppercase;letter-spacing:.7px;
        }
        .nt-product-title {
          display:-webkit-box;overflow:hidden;
          min-height:36px;margin-top:6px;
          color:#f7f1ff;text-decoration:none;
          font-size:12px;font-weight:800;line-height:1.45;
          -webkit-line-clamp:2;-webkit-box-orient:vertical;
        }
        .nt-price {
          margin-top:9px;color:#c4f66a;
          font-size:18px;font-weight:950;
        }
        .nt-seller {
          display:flex;align-items:center;gap:6px;
          margin-top:9px;color:#d2c2e3;
          font-size:10px;font-weight:750;text-decoration:none;
        }
        .nt-seller-icon {
          display:grid;place-items:center;flex:0 0 24px;
          width:24px;height:24px;border-radius:8px;
          background:#332044;color:#c99cff;
        }
        .nt-seller-name {
          overflow:hidden;text-overflow:ellipsis;white-space:nowrap;
        }
        .nt-location {
          display:flex;align-items:center;gap:5px;
          margin-top:7px;color:#9f91ae;font-size:9px;
        }
        .nt-card-bottom {
          display:flex;align-items:center;justify-content:space-between;
          gap:7px;margin-top:11px;padding-top:10px;
          border-top:1px solid #ffffff12;
        }
        .nt-stock {font-size:9px;font-weight:850}
        .nt-stock.yes {color:#b9ef7c}
        .nt-stock.no {color:#ff91a1}
        .nt-view {
          display:flex;align-items:center;gap:4px;
          color:#d6b7fa;font-size:10px;font-weight:900;
          text-decoration:none;
        }
        .nt-state {
          min-height:150px;display:grid;place-content:center;
          justify-items:center;gap:10px;text-align:center;
          border:1px dashed #59416f;border-radius:17px;
          background:#171020;padding:24px;
        }
        .nt-state p {max-width:350px;color:#a99bb9;font-size:11px;line-height:1.6}
        .nt-state h3 {margin:0}
        .nt-state button {
          border:1px solid #76549a;border-radius:10px;
          background:#302044;color:#f2e8ff;
          padding:10px 13px;font-size:10px;font-weight:850;
        }
        @media(min-width:650px) {
          .nt-grid {grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
          .nt-card-body {padding:14px}
        }
        @media(min-width:1050px) {
          .nt-grid {grid-template-columns:repeat(4,minmax(0,1fr))}
        }
        @media(max-width:650px) {
          .nt-hero {grid-template-columns:1fr;min-height:auto}
          .nt-hero-art {min-height:155px}
          .nt-art-circle {width:125px;height:125px}
          .nt-benefits {grid-template-columns:1fr}
          .nt-benefit {padding:9px}
        }
      `}</style>

      <header className="nt-topline">
        <div className="nt-brand">
          <span className="nt-brand-icon"><ShoppingBag size={22}/></span>
          <div>
            <strong>NaijaTrade</strong>
            <small>Shop Nigerian. Shop confidently.</small>
          </div>
        </div>
        <Link to="/naijatrade/orders" className="nt-top-action">
          <Package size={15}/> My orders
        </Link>
      </header>

      <section className="nt-hero">
        <div>
          <span className="nt-kicker"><Sparkles size={14}/> AFRINET SHOPPING</span>
          <h1>Find your next<br/><span>favourite thing.</span></h1>
          <p>
            Discover products from approved Nigerian sellers.
            Compare listings, explore seller stores and pay securely
            from your AFRINET wallet.
          </p>
          <label className="nt-search">
            <Search size={19}/>
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search products, brands and more..."
              aria-label="Search products"
            />
            {search && <button type="button" onClick={() => setSearch("")} aria-label="Clear search"><X size={16}/></button>}
          </label>
        </div>
        <div className="nt-hero-art" aria-hidden="true">
          <div className="nt-art-circle"><ShoppingBag size={62}/></div>
          <span className="nt-art-tag one"><ShieldCheck size={15}/> Approved sellers</span>
          <span className="nt-art-tag two"><Truck size={15}/> Track your order</span>
          <span className="nt-art-tag three"><Heart size={15}/> Great finds</span>
        </div>
      </section>

      <section className="nt-benefits">
        <div className="nt-benefit">
          <span className="nt-benefit-icon"><ShieldCheck size={17}/></span>
          <div><strong>Reviewed listings</strong><small>Shop approved products</small></div>
        </div>
        <div className="nt-benefit">
          <span className="nt-benefit-icon"><ShoppingBag size={17}/></span>
          <div><strong>Wallet checkout</strong><small>Pay inside AFRINET</small></div>
        </div>
        <div className="nt-benefit">
          <span className="nt-benefit-icon"><Truck size={17}/></span>
          <div><strong>Order tracking</strong><small>Follow delivery progress</small></div>
        </div>
      </section>

      <section>
        <div className="nt-section-head">
          <div>
            <span className="nt-kicker">EXPLORE THE MARKET</span>
            <h2>Shop by category</h2>
          </div>
          <button className="nt-refresh" type="button" onClick={() => setRefreshKey(v => v + 1)} disabled={loading}>
            <RefreshCw size={14}/> Refresh
          </button>
        </div>
        <div className="nt-categories">
          {categories.map(item => (
            <button
              key={item.name}
              type="button"
              className={`nt-category ${category === item.name ? "active" : ""}`}
              onClick={() => setCategory(item.name)}
            >
              <span>{item.icon}</span>{item.name}
            </button>
          ))}
        </div>
      </section>

      <section>
        <div className="nt-section-head">
          <div>
            <span className="nt-kicker">APPROVED SELLER LISTINGS</span>
            <h2>{search.trim() ? "Search results" : category === "All" ? "Discover products" : category}</h2>
          </div>
          <small>{loading ? "Loading..." : `${products.length} products`}</small>
        </div>

        {loading ? (
          <div className="nt-state"><RefreshCw size={22}/>Loading products...</div>
        ) : error ? (
          <div className="nt-state">
            <h3>Products couldn't load</h3><p>{error}</p>
            <button onClick={() => setRefreshKey(v => v + 1)}>Try again</button>
          </div>
        ) : products.length === 0 ? (
          <div className="nt-state">
            <ShoppingBag size={30}/>
            <h3>No products found</h3>
            <p>Try another search or category. Approved seller products will appear here.</p>
            <button onClick={() => {setSearch("");setCategory("All");}}>Explore all products</button>
          </div>
        ) : (
          <div className="nt-grid">
            {products.map(product => (
              <article className="nt-card" key={product.id}>
                <Link to={`/naijatrade/product/${product.id}`} className="nt-image">
                  {product.image_url ? (
                    <img src={product.image_url} alt={product.title} loading="lazy"/>
                  ) : (
                    <div className="nt-image-placeholder"><Package size={35}/><span>Image unavailable</span></div>
                  )}
                  <span className="nt-approved"><ShieldCheck size={12}/> Approved</span>
                </Link>
                <div className="nt-card-body">
                  <span className="nt-card-category">{product.category}</span>
                  <Link to={`/naijatrade/product/${product.id}`} className="nt-product-title">{product.title}</Link>
                  <div className="nt-price">{money(Number(product.price))}</div>
                  <Link to={`/naijatrade/seller/${product.seller_id}`} className="nt-seller">
                    <span className="nt-seller-icon"><Store size={13}/></span>
                    <span className="nt-seller-name">{product.trade_stores?.store_name || "Approved AFRINET seller"}</span>
                    <ArrowUpRight size={13}/>
                  </Link>
                  <div className="nt-location"><MapPin size={12}/>{product.trade_stores?.location || "Location not provided"}</div>
                  <div className="nt-card-bottom">
                    <span className={`nt-stock ${product.stock_quantity > 0 ? "yes" : "no"}`}>
                      {product.stock_quantity > 0 ? `${product.stock_quantity} in stock` : "Out of stock"}
                    </span>
                    <Link className="nt-view" to={`/naijatrade/product/${product.id}`}>
                      View details <ArrowRight size={14}/>
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
