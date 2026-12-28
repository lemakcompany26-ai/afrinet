import { useEffect, useState } from "react";
import { Search, SlidersHorizontal, Wrench } from "lucide-react";
import { getFixServices } from "../lib/marketplace";
import ServiceCard from "../components/ServiceCard";
import type { FixService } from "../types/marketplace";

const categories = [
  "All services",
  "Electrician",
  "Plumbing",
  "Mechanic",
  "Carpentry",
  "Welding",
  "Cleaning",
  "Painting",
  "Legal",
  "Catering",
  "Fashion",
  "Technology",
];

export default function NaijaFixPage() {
  const [services, setServices] = useState<FixService[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All services");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError("");

      try {
        const results = await getFixServices(search);
        if (active) setServices(results);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Could not load services."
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
  }, [search]);

  const filtered = services.filter((service) => {
    return (
      category === "All services" ||
      service.category.toLowerCase() === category.toLowerCase()
    );
  });

  return (
    <div className="marketplace-page">
      <section className="marketplace-hero fix-hero">
        <span className="section-kicker">FIND THE RIGHT PROFESSIONAL</span>
        <h1>Every skill. Every service. <span>One place.</span></h1>
        <p>
          Discover skilled professionals and local services for your home,
          business and everyday needs.
        </p>

        <div className="marketplace-search">
          <Search size={19} />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search electrician, mechanic, lawyer..."
            aria-label="Search services"
          />
          <SlidersHorizontal size={18} />
        </div>
      </section>

      <section className="marketplace-section">
        <div className="section-heading">
          <div>
            <span className="section-kicker">EXPLORE PROFESSIONALS</span>
            <h2>Find a service</h2>
          </div>
          <span className="result-count">{filtered.length} results</span>
        </div>

        <div className="category-scroller">
          {categories.map((item) => (
            <button
              key={item}
              className={`category-chip ${category === item ? "active" : ""}`}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="marketplace-message">Loading available services...</div>
        ) : error ? (
          <div className="marketplace-message error-message">
            {error}
          </div>
        ) : filtered.length === 0 ? (
          <div className="marketplace-empty">
            <Wrench size={32} />
            <h3>No services found yet</h3>
            <p>Try another search or category. New professionals can publish listings as they join.</p>
          </div>
        ) : (
          <div className="fix-grid">
            {filtered.map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
