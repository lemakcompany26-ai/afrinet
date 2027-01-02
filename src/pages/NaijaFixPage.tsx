
import { useEffect, useMemo, useState } from "react";
import {
  Search, MapPin, Wrench, Zap, Droplets, CarFront, Hammer,
  Sparkles, Paintbrush, Scale, Utensils, Laptop, Shirt,
  LocateFixed, X, BriefcaseBusiness, ShieldCheck, ArrowRight,
  SlidersHorizontal, Star, CalendarDays, Clock3, RefreshCw,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Link } from "react-router-dom";
import { getFixCategories, getFixServices } from "../lib/marketplace";
import ServiceCard from "../components/ServiceCard";
import type { FixService, FixServiceCategory } from "../types/marketplace";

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
  { id:"electrician", name:"Electrician", description:"", icon_key:"zap", is_active:true, sort_order:10, created_at:"", updated_at:"" },
  { id:"plumbing", name:"Plumbing", description:"", icon_key:"droplets", is_active:true, sort_order:20, created_at:"", updated_at:"" },
  { id:"mechanic", name:"Mechanic", description:"", icon_key:"car", is_active:true, sort_order:30, created_at:"", updated_at:"" },
  { id:"carpentry", name:"Carpentry", description:"", icon_key:"hammer", is_active:true, sort_order:40, created_at:"", updated_at:"" },
  { id:"welding", name:"Welding", description:"", icon_key:"wrench", is_active:true, sort_order:50, created_at:"", updated_at:"" },
  { id:"cleaning", name:"Cleaning", description:"", icon_key:"sparkles", is_active:true, sort_order:60, created_at:"", updated_at:"" },
  { id:"painting", name:"Painting", description:"", icon_key:"paintbrush", is_active:true, sort_order:70, created_at:"", updated_at:"" },
  { id:"legal", name:"Legal", description:"", icon_key:"scale", is_active:true, sort_order:80, created_at:"", updated_at:"" },
  { id:"catering", name:"Catering", description:"", icon_key:"utensils", is_active:true, sort_order:90, created_at:"", updated_at:"" },
  { id:"technology", name:"Technology", description:"", icon_key:"laptop", is_active:true, sort_order:100, created_at:"", updated_at:"" },
  { id:"fashion", name:"Fashion", description:"", icon_key:"shirt", is_active:true, sort_order:110, created_at:"", updated_at:"" },
  { id:"general", name:"General services", description:"", icon_key:"briefcase", is_active:true, sort_order:120, created_at:"", updated_at:"" },
];

function distanceInKm(lat1:number, lon1:number, lat2:number, lon2:number) {
  const rad = (v:number) => v * Math.PI / 180;
  const dLat = rad(lat2-lat1);
  const dLon = rad(lon2-lon1);
  const a = Math.sin(dLat/2)**2 +
    Math.cos(rad(lat1))*Math.cos(rad(lat2))*Math.sin(dLon/2)**2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

export default function NaijaFixPage() {
  const [services, setServices] = useState<FixService[]>([]);
  const [serviceCategories, setServiceCategories] = useState<FixServiceCategory[]>(fallbackCategories);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All services");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);
  const [nearbyOnly, setNearbyOnly] = useState(false);
  const [userPosition, setUserPosition] = useState<{latitude:number;longitude:number}|null>(null);
  const [locationBusy, setLocationBusy] = useState(false);
  const [locationError, setLocationError] = useState("");
  const [radius, setRadius] = useState("25");

  useEffect(() => {
    let active = true;
    getFixCategories()
      .then(result => {
        if (active && result.length) setServiceCategories(result);
      })
      .catch(() => {
        if (active) setServiceCategories(fallbackCategories);
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError("");
      try {
        const result = await getFixServices(search, category);
        if (active) setServices(result);
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : "Could not load approved professionals.");
      } finally {
        if (active) setLoading(false);
      }
    }
    const timer = window.setTimeout(() => void load(), 250);
    return () => { active = false; window.clearTimeout(timer); };
  }, [search, category, retryKey]);

  function enableNearby() {
    setLocationError("");
    if (!navigator.geolocation) {
      setLocationError("Location services are not supported by this browser.");
      return;
    }
    setLocationBusy(true);
    navigator.geolocation.getCurrentPosition(
      position => {
        setUserPosition({
          latitude:position.coords.latitude,
          longitude:position.coords.longitude,
        });
        setNearbyOnly(true);
        setLocationBusy(false);
      },
      geoError => {
        setLocationBusy(false);
        setLocationError(
          geoError.code === geoError.PERMISSION_DENIED
            ? "Location permission was denied. Allow location access in your browser settings."
            : "We could not get your location. Please try again."
        );
      },
      {enableHighAccuracy:true,timeout:15000,maximumAge:60000}
    );
  }

  const visibleServices = useMemo(() => {
    if (!nearbyOnly || !userPosition) return services;
    return services
      .map(service => {
        if (service.gps_latitude == null || service.gps_longitude == null) {
          return {...service,distance_km:null};
        }
        const distance = distanceInKm(
          userPosition.latitude,userPosition.longitude,
          service.gps_latitude,service.gps_longitude
        );
        return {...service,distance_km:Number(distance.toFixed(1))};
      })
      .filter(service => service.distance_km !== null && service.distance_km <= Number(radius))
      .sort((a,b) => (a.distance_km ?? Infinity)-(b.distance_km ?? Infinity));
  },[services,nearbyOnly,userPosition,radius]);

  const categories = useMemo(() => [
    {name:"All services",icon:BriefcaseBusiness},
    ...serviceCategories.map(item => ({
      name:item.name,
      icon:iconMap[item.icon_key] ?? BriefcaseBusiness,
    })),
  ],[serviceCategories]);

  const featuredCategories = categories.slice(1,7);

  return (
    <main className="nf-page">
      <style>{`
        .nf-page {max-width:1250px;margin:auto;padding:4px 0 100px;color:#f7f2ff}
        .nf-top {display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:17px}
        .nf-brand {display:flex;align-items:center;gap:10px}
        .nf-brand-icon {width:42px;height:42px;display:grid;place-items:center;border-radius:14px;background:linear-gradient(145deg,#a4e85a,#477d27);color:#14220c}
        .nf-brand strong {display:block;font-size:17px}
        .nf-brand small {display:block;margin-top:3px;color:#9caa91;font-size:10px}
        .nf-top-link {display:flex;align-items:center;gap:7px;padding:10px 12px;border:1px solid #4d623c;border-radius:11px;background:#192219;color:#dff7c9;font-size:10px;font-weight:850;text-decoration:none}
        .nf-hero {display:grid;grid-template-columns:1.1fr .9fr;gap:20px;align-items:center;overflow:hidden;padding:clamp(20px,4vw,36px);border:1px solid #587344;border-radius:23px;background:radial-gradient(circle at 85% 15%,#8dc45c35,transparent 36%),linear-gradient(135deg,#202d1b,#100f14 75%)}
        .nf-kicker {display:inline-flex;align-items:center;gap:7px;color:#c4f66a;font-size:10px;font-weight:900;letter-spacing:1.2px}
        .nf-hero h1 {margin:13px 0 10px;color:white;font-size:clamp(29px,5vw,48px);line-height:1.08;letter-spacing:-1.6px;font-weight:950}
        .nf-hero h1 span {color:#c4f66a}
        .nf-hero p {max-width:490px;color:#c0cbb8;font-size:12px;line-height:1.7}
        .nf-search {display:flex;align-items:center;gap:10px;max-width:540px;min-height:49px;margin-top:18px;padding:0 13px;border:1px solid #66834e;border-radius:13px;background:#10140e;color:#c4f66a}
        .nf-search input {flex:1;min-width:0;border:0;outline:0;background:transparent;color:white;font-size:12px}
        .nf-search input::placeholder {color:#899681}
        .nf-search button {border:0;background:transparent;color:#d8e9c9}
        .nf-nearby {display:flex;align-items:center;flex-wrap:wrap;gap:9px;margin-top:12px}
        .nf-nearby button,.nf-nearby select {display:flex;align-items:center;gap:6px;min-height:36px;padding:8px 10px;border:1px solid #5b7547;border-radius:10px;background:#1b2818;color:#e2f5d1;font-size:10px;font-weight:850}
        .nf-nearby button.selected {background:#2d4723;border-color:#a3e635}
        .nf-nearby button:disabled {opacity:.6}
        .nf-nearby label {display:flex;align-items:center;gap:6px;color:#c0cbb8;font-size:10px}
        .nf-location-error {color:#ffc1d0;font-size:10px}
        .nf-hero-art {position:relative;display:grid;place-items:center;min-height:220px}
        .nf-orbit {position:absolute;width:190px;height:190px;border:1px solid #a1d17b55;border-radius:50%}
        .nf-orbit.inner {width:140px;height:140px;border-style:dashed}
        .nf-art-center {width:110px;height:110px;display:grid;place-items:center;border:1px solid #a5d77d;border-radius:33px;background:linear-gradient(145deg,#527b38,#263c20);color:#d4ff9a;box-shadow:0 20px 55px #0007}
        .nf-float {position:absolute;display:grid;place-items:center;width:42px;height:42px;border:1px solid #688651;border-radius:13px;background:#202c1d;color:#d5f5b7;box-shadow:0 9px 25px #0005}
        .nf-float.a {top:12px;left:20%}.nf-float.b {top:35%;right:5%}.nf-float.c {bottom:25%;left:5%}.nf-float.d {bottom:5px;right:24%}
        .nf-art-caption {position:absolute;bottom:-2px;display:grid;gap:4px;text-align:center}
        .nf-art-caption strong {font-size:11px;color:#e4f4d7}.nf-art-caption small {font-size:9px;color:#a5b39a}
        .nf-trust {display:grid;grid-template-columns:repeat(3,1fr);gap:9px;margin:15px 0 23px}
        .nf-trust-card {display:flex;align-items:center;gap:9px;min-width:0;padding:11px;border:1px solid #35452d;border-radius:13px;background:#151c13}
        .nf-trust-icon {flex:0 0 31px;width:31px;height:31px;display:grid;place-items:center;border-radius:10px;background:#293d21;color:#c4f66a}
        .nf-trust-card strong {display:block;color:#eff8e8;font-size:10px}.nf-trust-card small {display:block;margin-top:3px;color:#9eaa96;font-size:9px}
        .nf-section-head {display:flex;align-items:center;justify-content:space-between;gap:12px;margin:22px 0 13px}
        .nf-section-head h2 {margin:4px 0 0;font-size:20px}
        .nf-section-head small {color:#a99bb9;font-size:10px}
        .nf-categories {display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:10px;margin:13px 0 25px}
        .nf-category {position:relative;display:grid;justify-items:start;gap:9px;min-height:100px;padding:12px;border:1px solid #3c5233;border-radius:14px;background:linear-gradient(145deg,#202b1c,#151a13);color:#f0f7e9;text-align:left}
        .nf-category span {width:35px;height:35px;display:grid;place-items:center;border-radius:11px;background:#304526;color:#c4f66a}
        .nf-category strong {font-size:10px;font-weight:850}
        .nf-category.active {border-color:#a3e635;background:linear-gradient(145deg,#2c4421,#182017)}
        .nf-category-arrow {position:absolute;right:9px;bottom:10px;color:#9aaf88}
        .nf-list-head {display:flex;align-items:flex-end;justify-content:space-between;gap:12px;margin-bottom:13px}
        .nf-list-head h2 {margin:4px 0;font-size:20px}
        .nf-list-head p {margin:5px 0 0;color:#9eaa96;font-size:10px}
        .nf-count {text-align:right}.nf-count strong {display:block;color:#c4f66a;font-size:23px}.nf-count small {color:#9eaa96;font-size:9px}
        .nf-filter {display:flex;align-items:center;gap:9px;margin:12px 0}
        .nf-filter-scroll {display:flex;flex:1;gap:7px;overflow-x:auto;scrollbar-width:none}
        .nf-filter-scroll::-webkit-scrollbar {display:none}
        .nf-filter-chip {flex:0 0 auto;padding:9px 12px;border:1px solid #405436;border-radius:10px;background:#171e15;color:#c9d6c0;font-size:10px;font-weight:800}
        .nf-filter-chip.active {border-color:#a3e635;background:#304523;color:#f3ffe8}
        .nf-reset {display:flex;align-items:center;gap:5px;flex:0 0 auto;padding:9px 10px;border:1px solid #4a5d3d;border-radius:10px;background:#202b1b;color:#dff1d0;font-size:10px;font-weight:800}
        .nf-results {display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:13px}
        .nf-result-wrap {min-width:0}
        .nf-distance {display:flex;align-items:center;gap:5px;margin:7px 0;color:#c4f66a;font-size:10px;font-weight:850}
        .nf-state {min-height:145px;display:grid;place-content:center;justify-items:center;gap:10px;padding:24px;border:1px dashed #536b43;border-radius:16px;background:#151b13;text-align:center}
        .nf-state p {max-width:360px;color:#a9b49f;font-size:11px;line-height:1.6}
        .nf-state button {padding:10px 13px;border:1px solid #779b58;border-radius:10px;background:#2c4421;color:#eaffdc;font-size:10px;font-weight:850}
        .nf-professional-cta {display:flex;align-items:center;justify-content:space-between;gap:16px;margin-top:28px;padding:21px;border:1px solid #536d40;border-radius:18px;background:linear-gradient(110deg,#26371e,#171b14)}
        .nf-professional-cta h2 {margin:6px 0;font-size:18px;color:#f4ffed}
        .nf-professional-cta p {max-width:570px;margin:0;color:#b5c2aa;font-size:11px;line-height:1.6}
        .nf-professional-cta a {display:flex;align-items:center;gap:7px;flex:0 0 auto;padding:12px 15px;border-radius:11px;background:#c4f66a;color:#18240e;font-size:11px;font-weight:950;text-decoration:none}
        @media(max-width:850px) {.nf-categories{grid-template-columns:repeat(3,minmax(0,1fr))}.nf-results{grid-template-columns:repeat(2,minmax(0,1fr))}}
        @media(max-width:650px) {.nf-hero{grid-template-columns:1fr}.nf-hero-art{min-height:190px}.nf-trust{grid-template-columns:1fr}.nf-professional-cta{align-items:flex-start;flex-direction:column}}
        @media(max-width:430px) {.nf-categories{grid-template-columns:repeat(2,minmax(0,1fr))}.nf-results{grid-template-columns:1fr}.nf-category{min-height:88px}}
      `}</style>

      <header className="nf-top">
        <div className="nf-brand">
          <span className="nf-brand-icon"><Wrench size={22}/></span>
          <div><strong>NaijaFix</strong><small>Find trusted local professionals</small></div>
        </div>
        <Link to="/bookings" className="nf-top-link"><CalendarDays size={15}/> My bookings</Link>
      </header>

      <section className="nf-hero">
        <div>
          <span className="nf-kicker"><Sparkles size={14}/> AFRINET SERVICES</span>
          <h1>Get the right help.<br/><span>Get it done.</span></h1>
          <p>
            Discover skilled professionals, compare their services and
            portfolios, and book trusted people for the work you need.
          </p>
          <label className="nf-search">
            <Search size={18}/>
            <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="What service do you need?" aria-label="Search services"/>
            {search && <button type="button" onClick={()=>setSearch("")} aria-label="Clear search"><X size={16}/></button>}
          </label>
          <div className="nf-nearby">
            <button type="button" className={nearbyOnly?"selected":""} onClick={nearbyOnly?()=>setNearbyOnly(false):enableNearby} disabled={locationBusy}>
              <LocateFixed size={14}/>{locationBusy?"Finding you...":nearbyOnly?"Nearby filter on":"Find professionals near me"}
            </button>
            {nearbyOnly && <label>Within
              <select value={radius} onChange={e=>setRadius(e.target.value)}>
                <option value="5">5 km</option><option value="10">10 km</option><option value="25">25 km</option><option value="50">50 km</option><option value="100">100 km</option>
              </select>
            </label>}
          </div>
          {locationError && <p className="nf-location-error" role="alert">{locationError}</p>}
        </div>
        <div className="nf-hero-art" aria-hidden="true">
          <div className="nf-orbit"/><div className="nf-orbit inner"/>
          <div className="nf-art-center"><Wrench size={46}/></div>
          <span className="nf-float a"><Zap size={19}/></span>
          <span className="nf-float b"><Hammer size={19}/></span>
          <span className="nf-float c"><Paintbrush size={19}/></span>
          <span className="nf-float d"><Droplets size={19}/></span>
          <div className="nf-art-caption"><strong>Local skills. Real solutions.</strong><small>Professionals across Nigeria</small></div>
        </div>
      </section>

      <section className="nf-trust">
        <div className="nf-trust-card"><span className="nf-trust-icon"><ShieldCheck size={16}/></span><div><strong>Reviewed listings</strong><small>Discover approved services</small></div></div>
        <div className="nf-trust-card"><span className="nf-trust-icon"><Star size={16}/></span><div><strong>Customer ratings</strong><small>Compare professional reviews</small></div></div>
        <div className="nf-trust-card"><span className="nf-trust-icon"><CalendarDays size={16}/></span><div><strong>Easy booking</strong><small>Request a suitable time</small></div></div>
      </section>

      <section>
        <div className="nf-section-head">
          <div><span className="nf-kicker">FIND THE RIGHT EXPERT</span><h2>Browse services</h2></div>
          <small>{serviceCategories.length} categories</small>
        </div>
        <div className="nf-categories">
          {featuredCategories.map(({name,icon:Icon})=>(
            <button key={name} type="button" className={`nf-category ${category===name?"active":""}`} onClick={()=>setCategory(name)}>
              <span><Icon size={19}/></span><strong>{name}</strong><ArrowRight size={14} className="nf-category-arrow"/>
            </button>
          ))}
        </div>
      </section>

      <section>
        <div className="nf-list-head">
          <div>
            <span className="nf-kicker">PROFESSIONAL DIRECTORY</span>
            <h2>{nearbyOnly?"Professionals near you":category==="All services"?"Available professionals":`${category} professionals`}</h2>
            <p>Explore services, work samples and professional profiles.</p>
          </div>
          <div className="nf-count"><strong>{visibleServices.length}</strong><small>services</small></div>
        </div>

        <div className="nf-filter">
          <div className="nf-filter-scroll">
            {categories.map(({name})=>(
              <button key={name} type="button" className={`nf-filter-chip ${category===name?"active":""}`} onClick={()=>setCategory(name)}>{name}</button>
            ))}
          </div>
          <button type="button" className="nf-reset" onClick={()=>{setCategory("All services");setSearch("");setNearbyOnly(false);}}>
            <SlidersHorizontal size={13}/> Reset
          </button>
        </div>

        {loading ? (
          <div className="nf-state"><RefreshCw size={22}/><p>Finding approved professionals...</p></div>
        ) : error ? (
          <div className="nf-state"><h3>Services couldn't load</h3><p>{error}</p><button type="button" onClick={()=>setRetryKey(v=>v+1)}>Try again</button></div>
        ) : visibleServices.length===0 ? (
          <div className="nf-state"><Wrench size={28}/><h3>No matching professionals yet</h3><p>Try another category or search term. New approved services will appear here.</p><button type="button" onClick={()=>{setSearch("");setCategory("All services");setNearbyOnly(false);}}>Show all services</button></div>
        ) : (
          <div className="nf-results">
            {visibleServices.map(service=>(
              <div className="nf-result-wrap" key={service.id}>
                <ServiceCard service={service}/>
                {nearbyOnly && service.distance_km!=null && <span className="nf-distance"><MapPin size={12}/>{service.distance_km} km away</span>}
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="nf-professional-cta">
        <div>
          <span className="nf-kicker">ARE YOU A PROFESSIONAL?</span>
          <h2>Turn your skills into bookings.</h2>
          <p>Create your professional profile, add services and portfolio photos, set your working hours and let customers find you.</p>
        </div>
        <Link to="/professional/services/new">List your service <ArrowRight size={15}/></Link>
      </section>
    </main>
  );
}
