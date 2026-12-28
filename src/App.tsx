import { useEffect, useState } from "react";
import AuthGuard from "./components/AuthGuard";
import OnboardingGuard from "./components/OnboardingGuard";
import SignInPage from "./pages/SignInPage";
import SignUpPage from "./pages/SignUpPage";
import OnboardingPage from "./pages/OnboardingPage";
import {
  ArrowRight, Search, Menu, X, MapPin, ShieldCheck, Star,
  Wrench, ShoppingBag, BriefcaseBusiness, Store, Truck,
  MessageCircle, Sparkles, Users, Zap
} from "lucide-react";

type Section = "home" | "fix" | "trade";

type MediaItem = {
  title: string;
  subtitle: string;
  images: string[];
};

const professionals: MediaItem[] = [
  {
    title: "Electricians",
    subtitle: "Electrical installation and repairs",
    images: [
      "photo-1621905251918-48416bd8575a",
      "photo-1621905251189-08b45d6a269e",
      "photo-1509391366360-2e959784a276"
    ]
  },
  {
    title: "Lawyers",
    subtitle: "Legal services and consultation",
    images: [
      "photo-1589829545856-d10d557cf95f",
      "photo-1521587760476-6c12a4b040da",
      "photo-1450101499163-c8848c66ca85"
    ]
  },
  {
    title: "Welders",
    subtitle: "Metalwork and fabrication",
    images: [
      "photo-1504917595217-d4dc5ebe6122",
      "photo-1567789884554-0b844b597180",
      "photo-1581092160562-40aa08e78837"
    ]
  },
  {
    title: "Mechanics",
    subtitle: "Vehicle repairs and servicing",
    images: [
      "photo-1486262715619-67b85e0b08d3",
      "photo-1632823471565-1ecdf5c5b5c2",
      "photo-1487754180451-c456f719a1fc"
    ]
  },
  {
    title: "Plumbers",
    subtitle: "Pipes, fittings and water systems",
    images: [
      "photo-1607472586893-edb57bdc0e39",
      "photo-1621905252507-b35492cc74b4",
      "photo-1504148455328-c376907d081c"
    ]
  },
  {
    title: "Carpenters",
    subtitle: "Furniture and woodwork",
    images: [
      "photo- woodworking",
      "photo-1601058268499-e52658b8bb88",
      "photo-1530124566582-a618bc2615dc"
    ]
  },
  {
    title: "Cleaning teams",
    subtitle: "Home and office cleaning",
    images: [
      "photo-1581578731548-c64695cc6952",
      "photo-1527515637462-cff94eecc1ac",
      "photo-1527515862127-a4fc05baf7a5"
    ]
  },
  {
    title: "Fashion designers",
    subtitle: "Tailoring and fashion",
    images: [
      "photo-1558618666-fcd25c85cd64",
      "photo-1590736969955-71cc94901144",
      "photo-1529139574466-a303027c1d8b"
    ]
  },
  {
    title: "More professionals",
    subtitle: "Discover skills around you",
    images: [
      "photo-1521737711867-e3b97375f902",
      "photo-1516321318423-f06f85e504b3",
      "photo-1521791136064-7986c2920216"
    ]
  }
];

const businesses: MediaItem[] = [
  {
    title: "Shop owners",
    subtitle: "Grow your store online",
    images: [
      "photo-1441986300917-64674bd600d8",
      "photo-1604719312566-8912e9c8a213",
      "photo-1555529669-e69e7aa0ba9a"
    ]
  },
  {
    title: "Wholesalers",
    subtitle: "Supply products in bulk",
    images: [
      "photo-1542838132-92c53300491e",
      "photo-1601599561213-832382fd07ba",
      "photo-1578916171728-46686eac8d58"
    ]
  },
  {
    title: "Resellers",
    subtitle: "Sell products and reach buyers",
    images: [
      "photo-1556742049-0cfed4f6a45d",
      "photo-1556742502-ec7c0e9f34b1",
      "photo-1556740738-b6a63e27c4df"
    ]
  },
  {
    title: "Fashion businesses",
    subtitle: "Clothing, shoes and accessories",
    images: [
      "photo-1483985988355-763728e1935b",
      "photo-1445205170230-053b83016050",
      "photo-1490481651871-ab68de25d43d"
    ]
  },
  {
    title: "Electronics vendors",
    subtitle: "Phones, gadgets and devices",
    images: [
      "photo-1518770660439-4636190af475",
      "photo-1498049794561-7780e7231661",
      "photo-1468495244123-6c6c332eeece"
    ]
  },
  {
    title: "Food businesses",
    subtitle: "Food, groceries and provisions",
    images: [
      "photo-1542838132-92c53300491e",
      "photo-1547592180-85f173990554",
      "photo-1555396273-367ea4eb4db5"
    ]
  },
  {
    title: "Beauty businesses",
    subtitle: "Beauty products and services",
    images: [
      "photo-1608248543803-ba4f8c70ae0b",
      "photo-1596462502278-27bfdc403348",
      "photo-1522335789203-aabd1fc54bc9"
    ]
  },
  {
    title: "Distributors",
    subtitle: "Connect with more customers",
    images: [
      "photo-1586528116311-ad8dd3c8310d",
      "photo-1580674285054-bed31e145f59",
      "photo-1566576912321-d58ddd7a6088"
    ]
  },
  {
    title: "More businesses",
    subtitle: "Put your business in the spotlight",
    images: [
      "photo-1520607162513-77705c0f0d4a",
      "photo-1497366754035-f200968a6e72",
      "photo-1497366811353-6870744d04b2"
    ]
  }
];

const services = [
  "Plumbing", "Electrical work", "Welding", "Mechanic",
  "Carpentry", "Cleaning", "Legal services", "Fashion design"
];

const products = [
  "Electronics", "Fashion", "Home and furniture",
  "Food and groceries", "Beauty", "Phones and accessories"
];

function stockImage(id: string) {
  if (id === "photo- woodworking") {
    return "https://images.unsplash.com/photo-1530124566582-a618bc2615dc?auto=format&fit=crop&w=900&q=85";
  }
  return `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=85`;
}

function MediaGrid({
  items,
  onSelect
}: {
  items: MediaItem[];
  onSelect: () => void;
}) {
  const [indices, setIndices] = useState<number[]>(() =>
    items.map(() => 0)
  );

  useEffect(() => {
    const timer = window.setInterval(() => {
      setIndices((current) =>
        current.map((index, itemIndex) =>
          (index + 1) % items[itemIndex].images.length
        )
      );
    }, 3600);

    return () => window.clearInterval(timer);
  }, [items]);

  return (
    <div className="media-grid">
      {items.map((item, index) => {
        const image = item.images[indices[index]];

        return (
          <button
            type="button"
            className="media-tile"
            key={item.title}
            onClick={onSelect}
            aria-label={`Explore ${item.title}`}
          >
            <img
              key={image}
              src={stockImage(image)}
              alt={item.title}
              loading={index < 3 ? "eager" : "lazy"}
            />
            <span className="media-shade" />
            <span className="media-live"><span /> DISCOVER</span>
            <span className="media-caption">
              <strong>{item.title}</strong>
              <small>{item.subtitle}</small>
            </span>
            <span className="media-arrow"><ArrowRight size={16} /></span>
          </button>
        );
      })}
    </div>
  );
}

function App() {
  const [section, setSection] = useState<Section>("home");
  const [search, setSearch] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);

  const navigate = (next: Section) => {
    setSection(next);
    setMobileMenu(false);
    setSearch("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="app-shell">
      <div className="announcement">
        <Sparkles size={14} />
        <span>AFRINET — Connecting people, skills and businesses across Nigeria.</span>
      </div>

      <header className="navbar">
        <button className="brand" onClick={() => navigate("home")} aria-label="AFRINET home">
          <span className="brand-mark">A</span>
          <span>AFRI<span className="brand-green">NET</span></span>
        </button>

        <nav className="desktop-nav">
          <button className={section === "home" ? "nav-link active" : "nav-link"} onClick={() => navigate("home")}>Home</button>
          <button className={section === "fix" ? "nav-link active" : "nav-link"} onClick={() => navigate("fix")}>NaijaFix</button>
          <button className={section === "trade" ? "nav-link active" : "nav-link"} onClick={() => navigate("trade")}>NaijaTrade</button>
        </nav>

        <div className="nav-actions">
          <button className="login-button" onClick={() => navigate("home")}>Log in</button>
          <button className="signup-button" onClick={() => navigate("home")}>
            Get started <ArrowRight size={16} />
          </button>
        </div>

        <button className="menu-toggle" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Toggle navigation">
          {mobileMenu ? <X /> : <Menu />}
        </button>
      </header>

      {mobileMenu && (
        <div className="mobile-menu">
          <button onClick={() => navigate("home")}>Home</button>
          <button onClick={() => navigate("fix")}>NaijaFix — Find professionals</button>
          <button onClick={() => navigate("trade")}>NaijaTrade — Discover businesses</button>
        </div>
      )}

      <main>
        {section === "home" && (
          <>
            <section className="hero">
              <div className="hero-copy">
                <div className="eyebrow"><span className="live-dot" /> BUILT FOR NIGERIA</div>
                <h1>Find your people.<br /><span>Grow your hustle.</span></h1>
                <p>
                  Whether you need a skilled professional or want more customers
                  for your business, AFRINET brings opportunities together.
                </p>

                <div className="hero-search">
                  <Search size={19} />
                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search a skill, service or business..."
                    onKeyDown={(event) => {
                      if (event.key === "Enter") navigate("fix");
                    }}
                  />
                  <button onClick={() => navigate("fix")}>Explore <ArrowRight size={16} /></button>
                </div>

                <div className="hero-trust">
                  <span><ShieldCheck size={15} /> Trust-focused discovery</span>
                  <span><MapPin size={15} /> Across Nigeria</span>
                  <span><Zap size={15} /> One connected platform</span>
                </div>
              </div>

              <div className="hero-visual">
                <div className="hero-image hero-image-one" />
                <div className="hero-image hero-image-two" />
                <div className="hero-image hero-image-three" />
                <div className="hero-center">
                  <span className="hero-logo">A</span>
                  <strong>AFRINET</strong>
                  <small>ONE CONNECTED PLACE</small>
                </div>
                <div className="hero-float hero-float-one"><Wrench size={17} /> Skilled professionals</div>
                <div className="hero-float hero-float-two"><Store size={17} /> Growing businesses</div>
              </div>
            </section>

            <section className="discovery-section">
              <div className="section-heading">
                <div>
                  <span className="section-kicker">NAIJAFIX · SKILLS AND SERVICES</span>
                  <h2>Meet the people who get things done.</h2>
                  <p>Discover professionals across different trades and occupations.</p>
                </div>
                <button className="section-action" onClick={() => navigate("fix")}>
                  Explore NaijaFix <ArrowRight size={16} />
                </button>
              </div>

              <div className="media-intro">
                <span><span className="pulse-dot" /> AUTO-ROTATING DISCOVERY</span>
                <small>Photos change automatically in each tile</small>
              </div>

              <MediaGrid items={professionals} onSelect={() => navigate("fix")} />
            </section>

            <section className="discovery-section business-discovery">
              <div className="section-heading">
                <div>
                  <span className="section-kicker">NAIJATRADE · BUSINESSES AND COMMERCE</span>
                  <h2>Your business deserves to be seen.</h2>
                  <p>Discover shops, resellers, wholesalers, vendors and growing businesses.</p>
                </div>
                <button className="section-action" onClick={() => navigate("trade")}>
                  Explore NaijaTrade <ArrowRight size={16} />
                </button>
              </div>

              <div className="media-intro">
                <span><span className="pulse-dot" /> AUTO-ROTATING DISCOVERY</span>
                <small>Every tile cycles through different business photos</small>
              </div>

              <MediaGrid items={businesses} onSelect={() => navigate("trade")} />
            </section>

            <section className="marketplace-section">
              <div className="section-heading centered-heading">
                <div>
                  <span className="section-kicker">TWO MARKETPLACES · ONE AFRINET</span>
                  <h2>What would you like to do?</h2>
                  <p>Get help with a job or put your products in front of more buyers.</p>
                </div>
              </div>

              <div className="marketplace-grid">
                <article className="market-card fix-card">
                  <span className="market-icon"><BriefcaseBusiness size={25} /></span>
                  <span className="market-label">SERVICES MARKETPLACE</span>
                  <h3>NaijaFix<span>.</span></h3>
                  <p>Find electricians, mechanics, lawyers, welders, artisans and other professionals.</p>
                  <button className="market-cta fix-cta" onClick={() => navigate("fix")}>
                    Find a professional <ArrowRight size={17} />
                  </button>
                </article>

                <article className="market-card trade-card">
                  <span className="market-icon"><ShoppingBag size={25} /></span>
                  <span className="market-label">BUSINESS AND PRODUCTS MARKETPLACE</span>
                  <h3>NaijaTrade<span>.</span></h3>
                  <p>Discover local stores, wholesalers, resellers and products from businesses.</p>
                  <button className="market-cta trade-cta" onClick={() => navigate("trade")}>
                    Discover businesses <ArrowRight size={17} />
                  </button>
                </article>
              </div>
            </section>

            <section className="audience-section">
              <span className="section-kicker">MADE FOR EVERY SIDE OF THE MARKET</span>
              <h2>Whatever you do, there is room to grow.</h2>
              <div className="audience-grid">
                <div><Users /><strong>Customers</strong><small>Find the right people and products.</small></div>
                <div><Wrench /><strong>Professionals</strong><small>Showcase your skills and get discovered.</small></div>
                <div><Store /><strong>Business owners</strong><small>Build your store and reach buyers.</small></div>
                <div><Truck /><strong>Wholesalers and resellers</strong><small>Connect with customers and suppliers.</small></div>
              </div>
            </section>
          </>
        )}

        {section === "fix" && (
          <section className="simple-page">
            <span className="section-kicker">AFRINET / NAIJAFIX</span>
            <h1>Find skilled people.<br /><span>Get the job done.</span></h1>
            <p>Explore professionals and services across Nigeria.</p>
            <div className="simple-search"><Search /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search electrician, lawyer, mechanic..." /></div>
            <div className="simple-category-grid">
              {services.filter((item) => item.toLowerCase().includes(search.toLowerCase())).map((item) => (
                <article key={item}><Wrench /><strong>{item}</strong><small>Discover professionals in this category</small></article>
              ))}
            </div>
          </section>
        )}

        {section === "trade" && (
          <section className="simple-page">
            <span className="section-kicker">AFRINET / NAIJATRADE</span>
            <h1>Discover businesses.<br /><span>Trade and grow.</span></h1>
            <p>Explore sellers, wholesalers, resellers and local businesses.</p>
            <div className="simple-search"><Search /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search electronics, fashion, groceries..." /></div>
            <div className="simple-category-grid">
              {products.filter((item) => item.toLowerCase().includes(search.toLowerCase())).map((item) => (
                <article key={item}><ShoppingBag /><strong>{item}</strong><small>Discover businesses and products</small></article>
              ))}
            </div>
          </section>
        )}

        <section className="seller-banner">
          <div className="seller-symbol"><Store size={26} /></div>
          <div>
            <span className="section-kicker">BUILD WITH AFRINET</span>
            <h2>Have a skill, shop or business?</h2>
            <p>Get ready to showcase what you do and connect with more people.</p>
          </div>
          <button onClick={() => navigate("trade")}>Grow with AFRINET <ArrowRight size={17} /></button>
        </section>
      </main>

      <footer className="footer">
        <button className="brand footer-brand" onClick={() => navigate("home")}>
          <span className="brand-mark">A</span>
          <span>AFRI<span className="brand-green">NET</span></span>
        </button>
        <p>One platform. More opportunities. Built for Nigeria.</p>
        <div className="footer-links">
          <button onClick={() => navigate("fix")}>NaijaFix</button>
          <button onClick={() => navigate("trade")}>NaijaTrade</button>
          <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>Back to top ↑</button>
        </div>
        <small>© {new Date().getFullYear()} AFRINET. All rights reserved.</small>
      </footer>

      <nav className="mobile-bottom-nav">
        <button className={section === "home" ? "bottom-active" : ""} onClick={() => navigate("home")}><Sparkles size={19} /><span>Home</span></button>
        <button className={section === "fix" ? "bottom-active" : ""} onClick={() => navigate("fix")}><Wrench size={19} /><span>NaijaFix</span></button>
        <button className={section === "trade" ? "bottom-active" : ""} onClick={() => navigate("trade")}><ShoppingBag size={19} /><span>NaijaTrade</span></button>
      </nav>
    </div>
  );
}

export default App;
