import { ArrowRight, MapPin, Search, SlidersHorizontal } from "lucide-react";
import { useState } from "react";
import { fixCategories, fixProviders } from "../data/demo";

export default function NaijaFixPage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const visibleProviders = fixProviders.filter((provider) => {
    const matchesSearch =
      `${provider.name} ${provider.service} ${provider.location}`
        .toLowerCase()
        .includes(search.toLowerCase());
    const matchesCategory =
      category === "All" || provider.category === category;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="page-stack">
      <section className="module-hero fix-hero">
        <span className="eyebrow">NAIJAFIX · FIND A PROFESSIONAL</span>
        <h2>Get the right help.<br /><span>Get it done.</span></h2>
        <p>
          Discover service professionals for your home, business and
          everyday needs.
        </p>
        <div className="hero-points">
          <span>Local professionals</span>
          <span>Service discovery</span>
          <span>Booking-ready foundation</span>
        </div>
      </section>

      <section className="section-block">
        <div className="section-heading">
          <div>
            <span className="eyebrow">DISCOVER</span>
            <h2>Find a service</h2>
          </div>
          <span className="preview-tag">Sample listings</span>
        </div>

        <div className="discovery-toolbar">
          <label className="large-search">
            <Search size={18} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Try plumber, electrician, cleaner..."
            />
          </label>
          <button className="filter-button" type="button" disabled>
            <SlidersHorizontal size={17} /> Filters
          </button>
        </div>

        <div className="category-list">
          {fixCategories.map((item) => (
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

        <div className="listing-grid">
          {visibleProviders.map((provider) => (
            <article className="listing-card" key={provider.id}>
              <div className="listing-card-top">
                <div className="listing-avatar">{provider.initials}</div>
                <span className="listing-status">Sample profile</span>
              </div>
              <h3>{provider.name}</h3>
              <div className="listing-service">{provider.service}</div>
              <div className="listing-location"><MapPin size={14} /> {provider.location}</div>
              <p>{provider.description}</p>
              <button className="listing-action" type="button" disabled>
                Booking will be enabled after backend setup
                <ArrowRight size={15} />
              </button>
            </article>
          ))}
          {visibleProviders.length === 0 && (
            <div className="empty-state">
              <Search size={25} />
              <h3>No matching sample listings</h3>
              <p>Try another search term or select a different category.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
