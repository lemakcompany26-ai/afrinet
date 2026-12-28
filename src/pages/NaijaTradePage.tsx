import { ArrowRight, MapPin, Search, ShoppingBag } from "lucide-react";
import { useMemo, useState } from "react";
import { tradeCategories, tradeProducts } from "../data/demo";

export default function NaijaTradePage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const visibleProducts = useMemo(() => {
    return tradeProducts.filter((product) => {
      const matchesSearch =
        `${product.name} ${product.seller} ${product.location}`
          .toLowerCase()
          .includes(search.toLowerCase());
      const matchesCategory =
        category === "All" || product.category === category;
      return matchesSearch && matchesCategory;
    });
  }, [search, category]);

  return (
    <div className="page-stack">
      <section className="module-hero trade-hero">
        <span className="eyebrow">NAIJATRADE · LOCAL MARKETPLACE</span>
        <h2>Discover good finds.<br /><span>Shop local.</span></h2>
        <p>
          Explore products and connect with sellers and businesses around
          Nigeria.
        </p>
        <div className="hero-points">
          <span>Product discovery</span>
          <span>Local sellers</span>
          <span>Storefront foundation</span>
        </div>
      </section>

      <section className="section-block">
        <div className="section-heading">
          <div>
            <span className="eyebrow">MARKETPLACE</span>
            <h2>Explore products</h2>
          </div>
          <span className="preview-tag">Sample products</span>
        </div>

        <label className="large-search">
          <Search size={18} />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search products or sellers..."
          />
        </label>

        <div className="category-list">
          {tradeCategories.map((item) => (
            <button
              type="button"
              key={item}
              className={`category-chip${category === item ? " selected" : ""}`}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="product-grid">
          {visibleProducts.map((product) => (
            <article className="product-card" key={product.id}>
              <div className={`product-visual ${product.theme}`}>
                <ShoppingBag size={34} />
                <span>{product.category}</span>
              </div>
              <div className="product-info">
                <h3>{product.name}</h3>
                <div className="product-price">{product.price}</div>
                <div className="product-seller">{product.seller}</div>
                <div className="listing-location"><MapPin size={14} /> {product.location}</div>
                <button className="listing-action" type="button" disabled>
                  Orders will be enabled after backend setup
                  <ArrowRight size={15} />
                </button>
              </div>
            </article>
          ))}
          {visibleProducts.length === 0 && (
            <div className="empty-state">
              <ShoppingBag size={25} />
              <h3>No matching sample products</h3>
              <p>Try another search term or category.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
