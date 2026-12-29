import { useState } from "react";
import { Store, MapPin, Upload, Package } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import { requireSupabase } from "../lib/supabase";
import { uploadAfrinetImage } from "../lib/media";
import { getCurrentLocation } from "../lib/geolocation";

export default function SellerSetupPage() {
  const { user, profile, refreshProfile } = useAuth();
  const navigate = useNavigate();

  const [storeName, setStoreName] = useState("");
  const [storeDescription, setStoreDescription] = useState("");
  const [storePhone, setStorePhone] = useState("");
  const [location, setLocation] = useState(profile?.location || "");

  const [productName, setProductName] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [minimumPrice, setMinimumPrice] = useState("");
  const [maximumPrice, setMaximumPrice] = useState("");
  const [stock, setStock] = useState("1");
  const [condition, setCondition] = useState("new");

  const [storeLogo, setStoreLogo] = useState<File | null>(null);
  const [productImages, setProductImages] = useState<File[]>([]);
  const [gps, setGps] = useState<{ latitude: number; longitude: number } | null>(null);

  const [busy, setBusy] = useState(false);
  const [gpsBusy, setGpsBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function captureGps() {
    try {
      setGpsBusy(true);
      setMessage("");

      const result = await getCurrentLocation();

      setGps({
        latitude: result.latitude,
        longitude: result.longitude,
      });

      setMessage("Your store location has been captured.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "GPS failed.");
    } finally {
      setGpsBusy(false);
    }
  }

  function chooseImages(files: FileList | null) {
    if (!files) return;
    setProductImages(Array.from(files).slice(0, 5));
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    if (!user) {
      setMessage("Please sign in first.");
      return;
    }

    if (productImages.length === 0) {
      setMessage("Upload at least one product image.");
      return;
    }

    if (!gps) {
      setMessage("Capture your GPS location before submitting.");
      return;
    }

    const min = Number(minimumPrice);
    const max = Number(maximumPrice);
    const quantity = Number(stock);

    if (min <= 0 || max < min) {
      setMessage("Enter a valid minimum and maximum price.");
      return;
    }

    if (!Number.isInteger(quantity) || quantity < 0) {
      setMessage("Enter a valid stock quantity.");
      return;
    }

    try {
      setBusy(true);
      setMessage("");

      const db = requireSupabase();

      const logoUrl = storeLogo
        ? await uploadAfrinetImage(storeLogo, "seller-store")
        : null;

      const imageUrls = await Promise.all(
        productImages.map((file) =>
          uploadAfrinetImage(file, "seller-products")
        )
      );

      const { data: store, error: storeError } = await db
        .from("trade_stores")
        .insert({
          owner_id: user.id,
          store_name: storeName.trim(),
          description: storeDescription.trim(),
          location: location.trim(),
          phone: storePhone.trim(),
          logo_url: logoUrl,
          gps_latitude: gps.latitude,
          gps_longitude: gps.longitude,
          verification_status: "pending",
          is_active: false,
        })
        .select("id")
        .single();

      if (storeError) throw storeError;

      const { error: productError } = await db
        .from("trade_products")
        .insert({
          store_id: store.id,
          seller_id: user.id,
          title: productName.trim(),
          category: category.trim(),
          description: description.trim(),
          price: min,
          minimum_price: min,
          maximum_price: max,
          stock_quantity: quantity,
          condition,
          image_url: imageUrls[0],
          image_urls: imageUrls,
          gps_latitude: gps.latitude,
          gps_longitude: gps.longitude,
          verification_status: "pending",
          is_active: false,
        });

      if (productError) throw productError;

      const { error: profileError } = await db
        .from("profiles")
        .update({
          account_role: "seller",
          business_name: storeName.trim(),
          phone: storePhone.trim(),
          location: location.trim(),
          gps_latitude: gps.latitude,
          gps_longitude: gps.longitude,
          verification_status: "pending",
          profile_completed_at: new Date().toISOString(),
        })
        .eq("id", user.id);

      if (profileError) throw profileError;

      await refreshProfile();

      setMessage(
        "Your store and product have been submitted. They will appear in NaijaTrade after verification."
      );

      setTimeout(() => navigate("/account"), 1600);
    } catch (err) {
      setMessage(
        err instanceof Error
          ? err.message
          : "Could not submit your store."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="dashboard-page">
      <section className="dashboard-welcome">
        <div>
          <span className="section-kicker">SELLER REGISTRATION</span>
          <h1>Open your AFRINET store.</h1>
          <p>
            Create your seller profile and submit your first product for
            verification before it appears in NaijaTrade.
          </p>
        </div>
        <div className="welcome-symbol">
          <Store size={34} />
        </div>
      </section>

      <form className="auth-card" onSubmit={handleSubmit}>
        <h2>Store information</h2>

        <label className="form-label">Store name</label>
        <input
          className="form-input"
          value={storeName}
          onChange={(event) => setStoreName(event.target.value)}
          required
        />

        <label className="form-label">Store description</label>
        <textarea
          className="form-input"
          rows={3}
          value={storeDescription}
          onChange={(event) => setStoreDescription(event.target.value)}
          required
        />

        <label className="form-label">Store logo</label>
        <input
          className="form-input"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(event) =>
            setStoreLogo(event.target.files?.[0] || null)
          }
        />

        <label className="form-label">Store phone number</label>
        <input
          className="form-input"
          type="tel"
          value={storePhone}
          onChange={(event) => setStorePhone(event.target.value)}
          placeholder="+234..."
          required
        />

        <label className="form-label">Store address / location</label>
        <input
          className="form-input"
          value={location}
          onChange={(event) => setLocation(event.target.value)}
          placeholder="Area, town, city"
          required
        />

        <button
          type="button"
          className="button button-secondary"
          onClick={captureGps}
          disabled={gpsBusy}
        >
          <MapPin size={18} />
          {gpsBusy ? "Getting location..." : "Use my current GPS location"}
        </button>

        {gps && (
          <p className="auth-description">
            GPS captured: {gps.latitude.toFixed(5)}, {gps.longitude.toFixed(5)}
          </p>
        )}

        <hr />

        <h2><Package size={20} /> First product listing</h2>

        <label className="form-label">Product name</label>
        <input
          className="form-input"
          value={productName}
          onChange={(event) => setProductName(event.target.value)}
          required
        />

        <label className="form-label">Product category</label>
        <input
          className="form-input"
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          required
        />

        <label className="form-label">Product description</label>
        <textarea
          className="form-input"
          rows={4}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          required
        />

        <label className="form-label">Product photos — up to 5</label>
        <input
          className="form-input"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          onChange={(event) => chooseImages(event.target.files)}
          required
        />
        <p className="auth-description">
          Selected: {productImages.length} images.
        </p>

        <label className="form-label">Minimum price (₦)</label>
        <input
          className="form-input"
          type="number"
          min="1"
          step="0.01"
          value={minimumPrice}
          onChange={(event) => setMinimumPrice(event.target.value)}
          required
        />

        <label className="form-label">Maximum price (₦)</label>
        <input
          className="form-input"
          type="number"
          min="1"
          step="0.01"
          value={maximumPrice}
          onChange={(event) => setMaximumPrice(event.target.value)}
          required
        />

        <label className="form-label">Available stock quantity</label>
        <input
          className="form-input"
          type="number"
          min="0"
          step="1"
          value={stock}
          onChange={(event) => setStock(event.target.value)}
          required
        />

        <label className="form-label">Product condition</label>
        <select
          className="form-input"
          value={condition}
          onChange={(event) => setCondition(event.target.value)}
        >
          <option value="new">New</option>
          <option value="used">Used</option>
          <option value="refurbished">Refurbished</option>
        </select>

        {message && <p className="auth-description">{message}</p>}

        <button
          className="button button-primary"
          type="submit"
          disabled={busy}
        >
          <Upload size={18} />
          {busy ? "Submitting store..." : "Submit store and product for verification"}
        </button>
      </form>
    </main>
  );
}
