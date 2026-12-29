import { useEffect, useMemo, useState } from "react";
import {
  Search,
  MapPin,
  SlidersHorizontal,
  Wrench,
  Zap,
  Droplets,
  CarFront,
  Hammer,
  Sparkles,
  Paintbrush,
  Scale,
  Utensils,
  Laptop,
  Shirt,
  LocateFixed,
  X,
  BriefcaseBusiness,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";
import { Link } from "react-router-dom";
import { getFixServices } from "../lib/marketplace";
import ServiceCard from "../components/ServiceCard";
import type { FixService } from "../types/marketplace";

const categories = [
  { name: "All services", icon: BriefcaseBusiness },
  { name: "Electrician", icon: Zap },
  { name: "Plumbing", icon: Droplets },
  { name: "Mechanic", icon: CarFront },
  { name: "Carpentry", icon: Hammer },
  { name: "Welding", icon: Wrench },
  { name: "Cleaning", icon: Sparkles },
  { name: "Painting", icon: Paintbrush },
  { name: "Legal", icon: Scale },
  { name: "Catering", icon: Utensils },
  { name: "Technology", icon: Laptop },
  { name: "Fashion", icon: Shirt },
];

function distanceInKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
) {
  const toRad = (value: number) => (value * Math.PI) / 180;
  const earthRadius = 6371;

  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) ** 2;

  return earthRadius * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export default function NaijaFixPage() {
  const [services, setServices] = useState<FixService[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All services");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [nearbyOnly, setNearbyOnly] = useState(false);
  const [userPosition, setUserPosition] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [locationBusy, setLocationBusy] = useState(false);
  const [locationError, setLocationError] = useState("");
  const [radius, setRadius] = useState("25");

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError("");

      try {
        const results = await getFixServices(search, category);
        if (active) setServices(results);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Could not load approved professionals."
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
  }, [search, category]);

  function enableNearby() {
    setLocationError("");

    if (!navigator.geolocation) {
      setLocationError("Location services are not supported by this browser.");
      return;
    }

    setLocationBusy(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserPosition({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
        setNearbyOnly(true);
        setLocationBusy(false);
      },
      (geoError) => {
        setLocationBusy(false);

        if (geoError.code === geoError.PERMISSION_DENIED) {
          setLocationError(
            "Location permission was denied. Allow location access in your browser settings to find nearby professionals."
          );
        } else {
          setLocationError(
            "We could not get your location. Please try again."
          );
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 60000,
      }
    );
  }

  const visibleServices = useMemo(() => {
    let result = [...services];

    if (nearbyOnly && userPosition) {
      result = result
        .map((service) => {
          if (
            service.gps_latitude == null ||
            service.gps_longitude == null
          ) {
            return { ...service, distance_km: null };
          }

          const distance = distanceInKm(
            userPosition.latitude,
            userPosition.longitude,
            service.gps_latitude,
            service.gps_longitude
          );

          return {
            ...service,
            distance_km: Number(distance.toFixed(1)),
          };
        })
        .filter(
          (service) =>
            service.distance_km !== null &&
            service.distance_km <= Number(radius)
        )
        .sort(
          (a, b) =>
            (a.distance_km ?? Infinity) -
            (b.distance_km ?? Infinity)
        );
    }

    return result;
  }, [services, nearbyOnly, userPosition, radius]);

  const featuredCategories = categories.slice(1, 7);

  return (
    <main className="marketplace-page naijafix-page">
      <section className="marketplace-hero fix-hero naijafix-hero">
        <div className="fix-hero-copy">
          <span className="section-kicker">
            AFRINET · NAIJAFIX
          </span>

          <h1>
            Find trusted people
            <br />
            to get things <span>done.</span>
          </h1>

          <p>
            Connect with skilled professionals around Nigeria. Explore their
            services, view their work, and hire the right person for the job.
          </p>

          <div className="fix-hero-trust">
            <span><ShieldCheck size={15} /> Admin-reviewed listings</span>
            <span><BriefcaseBusiness size={15} /> Skilled professionals</span>
          </div>

          <div className="marketplace-search fix-search">
            <Search size={19} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="What service do you need?"
              aria-label="Search services and professionals"
            />
            {search && (
              <button
                type="button"
                className="fix-clear-search"
                onClick={() => setSearch("")}
                aria-label="Clear search"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <div className="fix-location-tools">
            <button
              type="button"
              className={`fix-nearby-button ${nearbyOnly ? "selected" : ""}`}
              onClick={nearbyOnly ? () => setNearbyOnly(false) : enableNearby}
              disabled={locationBusy}
            >
              <LocateFixed size={16} />
              {locationBusy
                ? "Finding your location..."
                : nearbyOnly
                  ? "Nearby filter on"
                  : "Find professionals near me"}
            </button>

            {nearbyOnly && (
              <label className="fix-radius-control">
                Within
                <select
                  value={radius}
                  onChange={(event) => setRadius(event.target.value)}
                >
                  <option value="5">5 km</option>
                  <option value="10">10 km</option>
                  <option value="25">25 km</option>
                  <option value="50">50 km</option>
                  <option value="100">100 km</option>
                </select>
              </label>
            )}
          </div>

          {locationError && (
            <p className="fix-location-error" role="alert">
              {locationError}
            </p>
          )}
        </div>

        <div className="fix-hero-art" aria-hidden="true">
          <div className="fix-hero-orbit fix-orbit-one" />
          <div className="fix-hero-orbit fix-orbit-two" />
          <div className="fix-hero-center">
            <Wrench size={48} />
          </div>
          <span className="fix-floating-icon fix-float-one"><Zap size={21} /></span>
          <span className="fix-floating-icon fix-float-two"><Hammer size={21} /></span>
          <span className="fix-floating-icon fix-float-three"><Paintbrush size={21} /></span>
          <span className="fix-floating-icon fix-float-four"><Droplets size={21} /></span>
          <div className="fix-hero-caption">
            <strong>Local skills. Real solutions.</strong>
            <span>Discover professionals across Nigeria.</span>
          </div>
        </div>
      </section>

      <section className="fix-category-section">
        <div className="section-heading">
          <div>
            <span className="section-kicker">BROWSE BY CATEGORY</span>
            <h2>What do you need done?</h2>
          </div>
          <span className="fix-category-hint">Choose a service</span>
        </div>

        <div className="fix-category-grid">
          {featuredCategories.map(({ name, icon: Icon }) => (
            <button
              key={name}
              type="button"
              className={`fix-category-tile ${
                category === name ? "active" : ""
              }`}
              onClick={() => setCategory(name)}
            >
              <span><Icon size={21} /></span>
              <strong>{name}</strong>
              <ArrowRight size={15} className="fix-category-arrow" />
            </button>
          ))}
        </div>
      </section>

      <section className="marketplace-section fix-listings-section">
        <div className="section-heading fix-listing-heading">
          <div>
            <span className="section-kicker">DISCOVER TALENT</span>
            <h2>
              {nearbyOnly
                ? "Professionals near you"
                : category === "All services"
                  ? "Available professionals"
                  : `${category} professionals`}
            </h2>
            <p className="fix-listing-subtitle">
              Every listing displayed here has passed the AFRINET listing review.
            </p>
          </div>

          <div className="fix-listing-count">
            <strong>{visibleServices.length}</strong>
            <span>services</span>
          </div>
        </div>

        <div className="fix-filter-row">
          <div className="category-scroller">
            {categories.map(({ name }) => (
              <button
                key={name}
                type="button"
                className={`category-chip ${
                  category === name ? "active" : ""
                }`}
                onClick={() => setCategory(name)}
              >
                {name}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="fix-reset-filter"
            onClick={() => {
              setCategory("All services");
              setSearch("");
              setNearbyOnly(false);
            }}
          >
            <SlidersHorizontal size={14} />
            Reset
          </button>
        </div>

        {loading ? (
          <div className="marketplace-message">
            <div className="auth-spinner" />
            <p>Finding approved professionals...</p>
          </div>
        ) : error ? (
          <div className="marketplace-message error-message">
            <h3>We couldn't load the services</h3>
            <p>{error}</p>
            <button
              type="button"
              className="primary-action"
              onClick={() => setSearch((value) => `${value} `)}
            >
              Try again
            </button>
          </div>
        ) : visibleServices.length === 0 ? (
          <div className="marketplace-empty fix-empty-state">
            <span className="fix-empty-icon"><Wrench size={28} /></span>
            <h3>No matching professionals yet</h3>
            <p>
              Try another category or search term. You can also check back as
              more professionals complete review and get approved.
            </p>
            <button
              type="button"
              className="primary-action"
              onClick={() => {
                setSearch("");
                setCategory("All services");
                setNearbyOnly(false);
              }}
            >
              Show all services
            </button>
          </div>
        ) : (
          <div className="fix-grid">
            {visibleServices.map((service) => (
              <div key={service.id} className="fix-service-card-wrap">
                <ServiceCard service={service} />
                {nearbyOnly && service.distance_km != null && (
                  <span className="fix-distance-label">
                    <MapPin size={12} />
                    {service.distance_km} km away
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="fix-professional-cta">
        <div>
          <span className="section-kicker">ARE YOU A PROFESSIONAL?</span>
          <h2>Let customers discover your skills.</h2>
          <p>
            Create your professional profile, upload your work samples and
            submit your service listing for admin review.
          </p>
        </div>
        <Link to="/professional/services/new" className="primary-action">
          List your service <ArrowRight size={16} />
        </Link>
      </section>
    </main>
  );
}
