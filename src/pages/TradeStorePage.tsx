import { useEffect, useState, type FormEvent } from "react";
import {
  Store,
  ShieldCheck,
  MapPin,
  ArrowRight,
  ImagePlus,
} from "lucide-react";

import { getMyTradeStore, saveTradeStore } from "../lib/trade";
import type { TradeStore } from "../types/trade";

import NigeriaLocationFields, {
  type NigeriaLocationValue,
} from "../components/NigeriaLocationFields";

const emptyLocation: NigeriaLocationValue = {
  location_state: "",
  location_lga: "",
  location_area: "",
  street_address: "",
  gps_latitude: null,
  gps_longitude: null,
  location_sharing_enabled: false,
};

export default function TradeStorePage() {
  const [store, setStore] = useState<TradeStore | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] =
    useState<NigeriaLocationValue>(emptyLocation);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;

    getMyTradeStore()
      .then((item) => {
        if (!active) return;

        setStore(item);
        setName(item?.store_name ?? "");
        setDescription(item?.description ?? "");

        if (item) {
          setLocation({
            location_state: item.location_state ?? "",
            location_lga: item.location_lga ?? "",
            location_area: item.location_area ?? "",
            street_address: item.street_address ?? "",
            gps_latitude: item.gps_latitude ?? null,
            gps_longitude: item.gps_longitude ?? null,
            location_sharing_enabled:
              item.location_sharing_enabled ?? false,
          });
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load your store."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");

    if (!name.trim()) {
      setError("Enter your store name.");
      return;
    }

    if (
      !location.location_state ||
      !location.location_lga ||
      !location.street_address.trim()
    ) {
      setError("Complete your state, LGA and street address.");
      return;
    }

    setSaving(true);

    try {
      const saved = await saveTradeStore({
        store_name: name.trim(),
        description: description.trim(),
        location: [
          location.location_area,
          location.location_lga,
          location.location_state,
        ].filter(Boolean).join(", "),
        location_state: location.location_state,
        location_lga: location.location_lga,
        location_area: location.location_area,
        street_address: location.street_address,
        gps_latitude: location.gps_latitude,
        gps_longitude: location.gps_longitude,
        location_sharing_enabled: location.location_sharing_enabled,
      });

      setStore(saved);
      setNotice(
        "Your store details have been saved. Store approval and product publication remain subject to review."
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not save your store."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="marketplace-page">
        <div className="auth-loading">
          <div className="auth-spinner" />
          <p>Loading your store...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="marketplace-page trade-form-page afrinet-store-page">
      <header className="afrinet-store-hero">
        <span className="afrinet-store-hero-icon">
          <Store size={29} />
        </span>

        <span className="marketplace-eyebrow">NAIJATRADE · SELLER CENTRE</span>

        <h1>{store ? "Manage your store" : "Create your store"}</h1>

        <p>
          Build your business presence and help customers discover
          your products on AFRINET.
        </p>

        <div className="afrinet-store-hero-tags">
          <span><ShieldCheck size={15} /> Store review</span>
          <span><MapPin size={15} /> Location discovery</span>
        </div>
      </header>

      {error && <p className="auth-error" role="alert">{error}</p>}
      {notice && <p className="auth-success" role="status">{notice}</p>}

      <form className="trade-form afrinet-store-form" onSubmit={handleSubmit}>
        <section className="afrinet-store-form-section">
          <div className="afrinet-store-section-heading">
            <span><Store size={20} /></span>
            <div>
              <h2>Store identity</h2>
              <p>Give your store a recognisable name and description.</p>
            </div>
          </div>

          <label>
            Store name
            <input
              required
              minLength={2}
              maxLength={100}
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Your business or store name"
            />
          </label>

          <label>
            About your store
            <textarea
              maxLength={3000}
              rows={5}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Describe your business, products and what makes your store different..."
            />
          </label>

          <div className="afrinet-store-tip">
            <ImagePlus size={18} />
            <span>
              You can manage your product photos separately in your
              seller products section.
            </span>
          </div>
        </section>

        <section className="afrinet-store-form-section">
          <div className="afrinet-store-section-heading">
            <span><MapPin size={20} /></span>
            <div>
              <h2>Business location</h2>
              <p>Set your location so nearby customers can find you.</p>
            </div>
          </div>

          <NigeriaLocationFields
            value={location}
            onChange={setLocation}
          />
        </section>

        <div className="afrinet-store-review-note">
          <ShieldCheck size={20} />
          <p>
            Saving your store information does not automatically
            approve or publish your store. Admin review and product
            moderation remain separate.
          </p>
        </div>

        <button
          className="trade-buy-button afrinet-store-submit"
          type="submit"
          disabled={saving}
        >
          {saving ? "Saving store..." : (
            <>
              Save store details
              <ArrowRight size={18} />
            </>
          )}
        </button>
      </form>
    </main>
  );
}
