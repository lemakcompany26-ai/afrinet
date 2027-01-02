
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { Link } from "react-router-dom";
import { ImagePlus, PackagePlus, Clock3 } from "lucide-react";

import {
  createTradeProduct,
  getMyTradeProducts,
  getMyTradeStore,
  updateTradeProduct,
} from "../lib/trade";
import { uploadUserImage } from "../lib/uploads";
import type { TradeProduct, TradeStore } from "../types/trade";

export default function TradeSellerProductsPage() {
  const imageRef = useRef<HTMLInputElement>(null);

  const [store, setStore] = useState<TradeStore | null>(null);
  const [products, setProducts] = useState<TradeProduct[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Other");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("1");
  const [deliveryDays, setDeliveryDays] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [condition, setCondition] =
    useState<"new" | "used" | "refurbished">("new");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  async function refresh() {
    const [myStore, myProducts] = await Promise.all([
      getMyTradeStore(),
      getMyTradeProducts(),
    ]);

    setStore(myStore);
    setProducts(myProducts);
  }

  useEffect(() => {
    refresh()
      .catch((error) => setMessage(error.message))
      .finally(() => setLoading(false));
  }, []);

  async function selectProductImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setMessage("");

    try {
      const url = await uploadUserImage(file, "trade-products");
      setImageUrl(url);
      setMessage("Product photo uploaded.");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Photo upload failed."
      );
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!store) return;

    const numericPrice = Number(price);
    const numericStock = Number(stock);
    const numericDeliveryDays = deliveryDays
      ? Number(deliveryDays)
      : null;

    if (
      !Number.isFinite(numericPrice) ||
      numericPrice <= 0 ||
      !Number.isInteger(numericStock) ||
      numericStock < 0
    ) {
      setMessage("Enter a valid price and stock quantity.");
      return;
    }

    if (
      numericDeliveryDays !== null &&
      (!Number.isInteger(numericDeliveryDays) ||
        numericDeliveryDays < 1 ||
        numericDeliveryDays > 365)
    ) {
      setMessage("Delivery duration must be between 1 and 365 days.");
      return;
    }

    setSaving(true);
    setMessage("");

    try {
      await createTradeProduct({
        store_id: store.id,
        title: title.trim(),
        description: description.trim(),
        category,
        price: numericPrice,
        stock_quantity: numericStock,
        image_url: imageUrl || undefined,
        condition,
        delivery_duration_days: numericDeliveryDays,
      });

      setTitle("");
      setDescription("");
      setPrice("");
      setStock("1");
      setDeliveryDays("");
      setImageUrl("");
      setCondition("new");

      await refresh();
      setMessage(
        "Product submitted. It will appear publicly after the required approval."
      );
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Could not list product."
      );
    } finally {
      setSaving(false);
    }
  }

  async function toggleProduct(product: TradeProduct) {
    try {
      await updateTradeProduct(product.id, {
        is_active: !product.is_active,
      });

      await refresh();
      setMessage(product.is_active ? "Product hidden." : "Product activated.");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Could not update product."
      );
    }
  }

  if (loading) {
    return (
      <main className="marketplace-page">
        <p>Loading seller centre...</p>
      </main>
    );
  }

  if (!store) {
    return (
      <main className="marketplace-page trade-empty">
        <PackagePlus size={36} />
        <h2>Set up your store first</h2>
        <p>You need a store before you can publish products.</p>
        <Link to="/seller/store">Create my store</Link>
      </main>
    );
  }

  return (
    <main className="marketplace-page trade-form-page">
      <span className="marketplace-eyebrow">SELLER CENTRE</span>
      <h1>Manage products</h1>

      <form className="trade-form" onSubmit={handleSubmit}>
        <h2>List a new product</h2>

        <label>
          Product name
          <input
            required
            minLength={2}
            maxLength={140}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
        </label>

        <label>
          Description
          <textarea
            rows={4}
            maxLength={5000}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        </label>

        <label>
          Category
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            {[
              "Electronics",
              "Fashion",
              "Phones",
              "Home & Living",
              "Beauty",
              "Food",
              "Building Materials",
              "Other",
            ].map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>

        <div className="trade-form-row">
          <label>
            Price (₦)
            <input
              required
              type="number"
              min="1"
              step="0.01"
              value={price}
              onChange={(event) => setPrice(event.target.value)}
            />
          </label>

          <label>
            Stock
            <input
              required
              type="number"
              min="0"
              step="1"
              value={stock}
              onChange={(event) => setStock(event.target.value)}
            />
          </label>
        </div>

        <label>
          <span style={{ display: "flex", alignItems: "center", gap: 7 }}>
            <Clock3 size={16} />
            Estimated delivery duration (days)
          </span>
          <input
            type="number"
            min="1"
            max="365"
            step="1"
            placeholder="Example: 3"
            value={deliveryDays}
            onChange={(event) => setDeliveryDays(event.target.value)}
          />
          <small>
            Leave blank if you need to confirm delivery time with the customer
            after receiving the order.
          </small>
        </label>

        <label>
          Condition
          <select
            value={condition}
            onChange={(event) =>
              setCondition(event.target.value as typeof condition)
            }
          >
            <option value="new">New</option>
            <option value="used">Used</option>
            <option value="refurbished">Refurbished</option>
          </select>
        </label>

        <div className="upload-field">
          <strong>Product photo</strong>
          <p>Select the product image from your device gallery.</p>

          <input
            ref={imageRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            hidden
            onChange={selectProductImage}
          />

          <button
            type="button"
            className="profile-photo-button"
            onClick={() => imageRef.current?.click()}
            disabled={uploading}
          >
            <ImagePlus size={16} />
            {uploading ? "Uploading..." : "Choose product photo"}
          </button>

          {imageUrl && (
            <img
              className="listing-upload-preview"
              src={imageUrl}
              alt="Product preview"
            />
          )}
        </div>

        <button
          className="trade-buy-button"
          disabled={saving || uploading}
        >
          {saving ? "Publishing..." : "Publish product"}
        </button>

        {message && <p role="status">{message}</p>}
      </form>

      <section className="trade-listing-section">
        <h2>Your listed products ({products.length})</h2>

        <div className="trade-seller-list">
          {products.map((product) => (
            <article key={product.id} className="trade-seller-row">
              <div>
                <strong>{product.title}</strong>
                <p>
                  ₦{Number(product.price).toLocaleString("en-NG")} ·{" "}
                  {product.stock_quantity} in stock
                </p>
                <small>
                  {product.delivery_duration_days
                    ? `Estimated delivery: ${product.delivery_duration_days} day(s)`
                    : "Delivery estimate not configured"}
                </small>
              </div>

              <button
                type="button"
                onClick={() => void toggleProduct(product)}
              >
                {product.is_active ? "Hide listing" : "Publish listing"}
              </button>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
