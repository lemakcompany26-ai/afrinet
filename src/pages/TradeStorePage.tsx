
import { FormEvent, useEffect, useState } from "react";
import { Store } from "lucide-react";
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
  const [location, setLocation] = useState<NigeriaLocationValue>(emptyLocation);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    getMyTradeStore()
      .then((item) => {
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
      .catch((error) => setMessage(error.message))
      .finally(() => setLoading(false));
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!location.location_state || !location.location_lga ||
        !location.street_address.trim()) {
      setMessage("Complete your state, LGA and street address.");
      return;
    }

    setSaving(true);
    setMessage("");

    try {
      const saved = await saveTradeStore({
        store_name: name,
        description,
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
      setMessage("Your store and location have been saved.");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Could not save your store."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="marketplace-page">
        <p>Loading your store...</p>
      </main>
    );
  }

  return (
    <main className="marketplace-page trade-form-page">
      <div className="trade-form-heading">
        <Store size={28} />
        <span className="marketplace-eyebrow">SELLER CENTRE</span>
        <h1>{store ? "Manage your store" : "Open your AFRINET store"}</h1>
        <p>
          Set up your business profile so customers can discover your
          products nearby.
        </p>
      </div>

      <form className="trade-form" onSubmit={handleSubmit}>
        <label>
          Store name
          <input
            required
            minLength={2}
            maxLength={100}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your business or store name"
          />
        </label>

        <label>
          About your store
          <textarea
            maxLength={3000}
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the products you sell..."
          />
        </label>

        <NigeriaLocationFields
          value={location}
          onChange={setLocation}
        />

        <button className="trade-buy-button" disabled={saving}>
          {saving ? "Saving..." : "Save store and location"}
        </button>

        {message && <p role="status">{message}</p>}
      </form>
    </main>
  );
}
