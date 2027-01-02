import { useEffect, useMemo, useState } from "react";
import {
  Search,
  MapPin,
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
  SlidersHorizontal,
  Star,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Link } from "react-router-dom";

import {
  getFixCategories,
  getFixServices,
} from "../lib/marketplace";

import ServiceCard from "../components/ServiceCard";

import type {
  FixService,
  FixServiceCategory,
} from "../types/marketplace";

const iconMap: Record<string, LucideIcon> = {
  zap: Zap,
  droplets: Droplets,
  car: CarFront,
  hammer: Hammer,
  wrench: Wrench,
  sparkles: Sparkles,
  paintbrush: Paintbrush,
  scale: Scale,
  utensils: Utensils,
  laptop: Laptop,
  shirt: Shirt,
  briefcase: BriefcaseBusiness,
};

const fallbackCategories: FixServiceCategory[] = [
  { id: "electrician", name: "Electrician", description: "", icon_key: "zap", is_active: true, sort_order: 10, created_at: "", updated_at: "" },
  { id: "plumbing", name: "Plumbing", description: "", icon_key: "droplets", is_active: true, sort_order: 20, created_at: "", updated_at: "" },
  { id: "mechanic", name: "Mechanic", description: "", icon_key: "car", is_active: true, sort_order: 30, created_at: "", updated_at: "" },
  { id: "carpentry", name: "Carpentry", description: "", icon_key: "hammer", is_active: true, sort_order: 40, created_at: "", updated_at: "" },
  { id: "welding", name: "Welding", description: "", icon_key: "wrench", is_active: true, sort_order: 50, created_at: "", updated_at: "" },
  { id: "cleaning", name: "Cleaning", description: "", icon_key: "sparkles", is_active: true, sort_order: 60, created_at: "", updated_at: "" },
  { id: "painting", name: "Painting", description: "", icon_key: "paintbrush", is_active: true, sort_order: 70, created_at: "", updated_at: "" },
  { id: "legal", name: "Legal", description: "", icon_key: "scale", is_active: true, sort_order: 80, created_at: "", updated_at: "" },
  { id: "catering", name: "Catering", description: "", icon_key: "utensils", is_active: true, sort_order: 90, created_at: "", updated_at: "" },
  { id: "technology", name: "Technology", description: "", icon_key: "laptop", is_active: true, sort_order: 100, created_at: "", updated_at: "" },
  { id: "fashion", name: "Fashion", description: "", icon_key: "shirt", is_active: true, sort_order: 110, created_at: "", updated_at: "" },
  { id: "general", name: "General services", description: "", icon_key: "briefcase", is_active: true, sort_order: 120, created_at: "", updated_at: "" },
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
  const [serviceCategories, setServiceCategories] =
    useState<FixServiceCategory[]>(fallbackCategories);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All services");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);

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

    async function loadCategories() {
      try {
        const result = await getFixCategories();

        if (active && result.length) {
          setServiceCategories(result);
        }
      } catch {
        if (active) setServiceCategories(fallbackCategories);
      }
    }

    void loadCategories();

    return () => {
      active = false;
    };
  }, []);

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
  }, [search, category, retryKey]);

  function enableNearby() {
    setLocationError("");

    if (!navigator.geolocation) {
      setLocationError(
        "Location services are not supported by this browser."
      );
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

  const categories = useMemo(
    () => [
      { name: "All services", icon: BriefcaseBusiness },
      ...serviceCategories.map((item) => ({
        name: item.name,
        icon: iconMap[item.icon_key] ?? BriefcaseBusiness,
      })),
    ],
    [serviceCategories]
  );

  const featuredCategories = categories.slice(1, 7);

  return (
    <main className="marketplace-page naijafix-page">
      <style>{`
        .naijafix-page {
          max-width: 1180px;
          margin: 0 auto;
          padding-bottom: 90px;
        }
        .naijafix-hero {
          display: grid;
          grid-template-columns: minmax(0,1.1fr) minmax(250px,.9fr);
          gap: 25px;
          align-items: center;
          padding: clamp(20px,4vw,38px);
          border: 1px solid #704c98;
          border-radius: 24px;
          background:
            radial-gradient(circle at 90% 15%,#58317a88,transparent 36%),
            linear-gradient(135deg,#21142f,#100b18 75%);
          overflow: hidden;
        }
        .naijafix-hero h1 {
          margin: 12px 0;
          color: #fff;
          font-size: clamp(29px,5vw,48px);
          line-height: 1.08;
          font-weight: 950;
          letter-spacing: -1.5px;
        }
        .naijafix-hero h1 span {
          color: #c4f66a;
        }
        .naijafix-hero p {
          max-width: 520px;
          color: #c2b5d0;
          font-size: 13px;
          line-height: 1.65;
        }
        .fix-hero-trust {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
          margin: 15px 0;
        }
        .fix-hero-trust span {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: #d9c8ec;
          font-size: 10px;
          font-weight: 800;
        }
        .fix-hero-trust svg {
          color: #c4f66a;
        }
        .fix-search {
          max-width: 560px;
          min-height: 52px;
          border: 1px solid #76549e;
          border-radius: 14px;
          background: #100b18;
        }
        .fix-search input {
          color: #fff;
          font-size: 13px;
        }
        .fix-clear-search {
          border: 0;
          background: transparent;
          color: #c4b5fd;
        }
        .fix-location-tools {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 10px;
          margin-top: 12px;
        }
        .fix-nearby-button,
        .fix-reset-filter {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          min-height: 37px;
          border: 1px solid #6d4b8c;
          border-radius: 10px;
          padding: 8px 11px;
          background: #2a1b3a;
          color: #e8d9f8;
          font-size: 10px;
          font-weight: 850;
        }
        .fix-nearby-button.selected {
          border-color: #a3e635;
          background: #1d321b;
          color: #d8f7b4;
        }
        .fix-nearby-button:disabled {
          opacity: .6;
        }
        .fix-radius-control {
          display: flex;
          align-items: center;
          gap: 6px;
          color: #cbbfda;
          font-size: 10px;
        }
        .fix-radius-control select {
          border: 1px solid #604477;
          border-radius: 8px;
          padding: 7px;
          background: #100b18;
          color: white;
        }
        .fix-location-error {
          color: #ffc1d0;
          font-size: 10px;
        }
        .fix-hero-art {
          position: relative;
          display: grid;
          place-items: center;
          min-height: 280px;
          isolation: isolate;
        }
        .fix-hero-orbit {
          position: absolute;
          width: 220px;
          height: 220px;
          border: 1px solid #a77bcf55;
          border-radius: 50%;
        }
        .fix-orbit-two {
          width: 165px;
          height: 165px;
          border-style: dashed;
        }
        .fix-hero-center {
          width: 115px;
          height: 115px;
          display: grid;
          place-items: center;
          border: 1px solid #b58be1;
          border-radius: 35px;
          background: linear-gradient(145deg,#5c3980,#28183b);
          color: #c4f66a;
          box-shadow: 0 20px 55px #0006;
        }
        .fix-floating-icon {
          position: absolute;
          width: 43px;
          height: 43px;
          display: grid;
          place-items: center;
          border: 1px solid #8060a0;
          border-radius: 14px;
          background: #21152f;
          color: #d8c2f4;
          box-shadow: 0 9px 25px #0005;
        }
        .fix-float-one { top: 22px; left: 25%; }
        .fix-float-two { top: 32%; right: 7%; }
        .fix-float-three { bottom: 27%; left: 9%; }
        .fix-float-four { bottom: 10px; right: 27%; }
        .fix-hero-caption {
          position: absolute;
          bottom: 0;
          display: grid;
          gap: 4px;
          text-align: center;
        }
        .fix-hero-caption strong {
          color: #e8d9f8;
          font-size: 12px;
        }
        .fix-hero-caption span {
          color: #a99ab9;
          font-size: 10px;
        }
        .fix-category-section,
        .fix-listings-section {
          margin-top: 27px;
        }
        .fix-category-grid {
          display: grid;
          grid-template-columns: repeat(6,minmax(0,1fr));
          gap: 10px;
          margin-top: 14px;
        }
        .fix-category-tile {
          position: relative;
          display: grid;
          justify-items: start;
          gap: 10px;
          min-height: 110px;
          padding: 13px;
          border: 1px solid #513b69;
          border-radius: 15px;
          background: linear-gradient(145deg,#241831,#15101d);
          color: #f0e7fa;
          text-align: left;
        }
        .fix-category-tile > span {
          width: 38px;
          height: 38px;
          display: grid;
          place-items: center;
          border-radius: 12px;
          background: #3a2850;
          color: #c4f66a;
        }
        .fix-category-tile strong {
          font-size: 10px;
          font-weight: 900;
        }
        .fix-category-tile.active {
          border-color: #a3e635;
          background: linear-gradient(145deg,#2b3d22,#171d16);
        }
        .fix-category-arrow {
          position: absolute;
          right: 10px;
          bottom: 12px;
          color: #9f8ab7;
        }
        .fix-category-hint {
          color: #a99ab9;
          font-size: 10px;
        }
        .fix-listing-heading {
          align-items: flex-end;
        }
        .fix-listing-subtitle {
          margin: 6px 0 0;
          color: #a99ab9;
          font-size: 10px;
        }
        .fix-listing-count {
          display: grid;
          justify-items: end;
        }
        .fix-listing-count strong {
          color: #c4f66a;
          font-size: 23px;
          font-weight: 950;
        }
        .fix-listing-count span {
          color: #a99ab9;
          font-size: 9px;
        }
        .fix-filter-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          margin: 14px 0;
        }
        .fix-filter-row .category-scroller {
          flex: 1;
          min-width: 0;
        }
        .fix-reset-filter {
          flex: 0 0 auto;
        }
        .fix-service-card-wrap {
          position: relative;
          min-width: 0;
        }
        .fix-distance-label {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          margin-top: 7px;
          color: #c4f66a;
          font-size: 10px;
          font-weight: 850;
        }
        .fix-card-rating {
          display: flex;
          align-items: center;
          gap: 5px;
          margin-top: 8px;
          color: #f8c85a;
          font-size: 10px;
        }
        .fix-card-rating span {
          color: #a99ab9;
        }
        .fix-professional-cta {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 18px;
          margin-top: 30px;
          padding: 22px;
          border: 1px solid #6c4a8b;
          border-radius: 19px;
          background: linear-gradient(110deg,#281a38,#171020);
        }
        .fix-professional-cta h2 {
          margin: 6px 0;
          font-size: 19px;
          color: #fff;
        }
        .fix-professional-cta p {
          max-width: 570px;
          margin: 0;
          color: #b8adc7;
          font-size: 11px;
          line-height: 1.55;
        }
        .fix-professional-cta .primary-action {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          flex: 0 0 auto;
        }
        @media(max-width:850px) {
          .fix-category-grid { grid-template-columns: repeat(3,minmax(0,1fr)); }
        }
        @media(max-width:650px) {
          .naijafix-hero { grid-template-columns: 1fr; }
          .fix-hero-art { min-height: 230px; }
          .fix-professional-cta {
            align-items: flex-start;
            flex-direction: column;
          }
        }
        @media(max-width:430px) {
          .fix-category-grid { grid-template-columns: repeat(2,minmax(0,1fr)); }
          .fix-category-tile { min-height: 95px; }
          .fix-filter-row { align-items: flex-start; }
        }
      `}</style>

      <section className="marketplace-hero fix-hero naijafix-hero">
        <div className="fix-hero-copy">
          <span className="section-kicker">AFRINET · NAIJAFIX</span>

          <h1>
            Find trusted people
            <br />
            to get things <span>done.</span>
          </h1>

          <p>
            Connect with skilled professionals around Nigeria. Compare
            services, explore work samples, check ratings and book the right
            person for your job.
          </p>

          <div className="fix-hero-trust">
            <span>
              <ShieldCheck size={15} />
              Admin-reviewed listings
            </span>
            <span>
              <Star size={15} />
              Customer ratings
            </span>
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
          <span className="fix-floating-icon fix-float-one">
            <Zap size={21} />
          </span>
          <span className="fix-floating-icon fix-float-two">
            <Hammer size={21} />
          </span>
          <span className="fix-floating-icon fix-float-three">
            <Paintbrush size={21} />
          </span>
          <span className="fix-floating-icon fix-float-four">
            <Droplets size={21} />
          </span>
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
              Listings are reviewed before publication.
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
              onClick={() => setRetryKey((value) => value + 1)}
            >
              Try again
            </button>
          </div>
        ) : visibleServices.length === 0 ? (
          <div className="marketplace-empty fix-empty-state">
            <span className="fix-empty-icon"><Wrench size={28} /></span>
            <h3>No matching professionals yet</h3>
            <p>
              Try another category or search term. More approved professionals
              will appear here as they join NaijaFix.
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
            Create your professional profile, set your work hours, upload
            portfolio samples and submit your service listing for review.
          </p>
        </div>

        <Link to="/professional/services/new" className="primary-action">
          List your service
          <ArrowRight size={16} />
        </Link>
      </section>
    </main>
  );
}
