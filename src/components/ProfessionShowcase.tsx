
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

import { professionalShowcase } from "../data/landingContent";

export default function ProfessionShowcase() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActive(
        (current) =>
          (current + 1) % professionalShowcase.length
      );
    }, 4500);

    return () => window.clearInterval(timer);
  }, []);

  return (
    <section className="af-showcase" id="naijafix">
      <div className="af-section-heading">
        <div>
          <span className="af-eyebrow">
            NAIJAFIX MARKETPLACE
          </span>

          <h2>
            Find the right professional{" "}
            <span>for every job.</span>
          </h2>

          <p>
            Discover skilled people and local service providers
            ready to get the work done.
          </p>
        </div>

        <Link to="/naijafix" className="af-text-link">
          Explore NaijaFix <ArrowRight size={17} />
        </Link>
      </div>

      <div className="af-profession-grid">
        {professionalShowcase.slice(0, 6).map(
          (item, index) => (
            <article
              className={`af-profession-card ${
                active === index ? "is-active" : ""
              }`}
              key={item.title}
            >
              <div className="af-media">
                {item.video && active === index ? (
                  <video
                    autoPlay
                    muted
                    loop
                    playsInline
                    poster={item.image}
                    onError={(event) => {
                      event.currentTarget.style.display =
                        "none";
                    }}
                  >
                    <source
                      src={item.video}
                      type="video/mp4"
                    />
                  </video>
                ) : null}

                <img
                  src={item.image}
                  alt={item.title}
                  loading="lazy"
                />

                <div className="af-media-shade" />
              </div>

              <div className="af-profession-content">
                <span>{item.category}</span>
                <h3>{item.title}</h3>
                <p>{item.description}</p>

                <Link
                  to="/naijafix"
                  aria-label={`Find ${item.title}`}
                >
                  Explore <ArrowRight size={15} />
                </Link>
              </div>
            </article>
          )
        )}
      </div>

      <div
        className="af-showcase-progress"
        aria-label="Showcase progress"
      >
        {professionalShowcase.slice(0, 6).map(
          (item, index) => (
            <button
              key={item.title}
              className={active === index ? "active" : ""}
              onClick={() => setActive(index)}
              aria-label={`Show ${item.title}`}
              type="button"
            />
          )
        )}
      </div>
    </section>
  );
}
