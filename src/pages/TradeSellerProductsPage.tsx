import { FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PackagePlus } from 'lucide-react';
import { createTradeProduct, getMyTradeProducts, getMyTradeStore, updateTradeProduct } from '../lib/trade';
import type { TradeProduct, TradeStore } from '../types/trade';

export default function TradeSellerProductsPage() {
const [store, setStore] = useState<TradeStore | null>(null);
const [products, setProducts] = useState<TradeProduct[]>([]);
const [title, setTitle] = useState('');
const [description, setDescription] = useState('');
const [category, setCategory] = useState('Other');
const [price, setPrice] = useState('');
const [stock, setStock] = useState('1');
const [imageUrl, setImageUrl] = useState('');
const [condition, setCondition] = useState<'new' | 'used' | 'refurbished'>('new');
const [loading, setLoading] = useState(true);
const [saving, setSaving] = useState(false);
const [message, setMessage] = useState('');

async function refresh() {
const [myStore, myProducts] = await Promise.all([getMyTradeStore(), getMyTradeProducts()]);
setStore(myStore);
setProducts(myProducts);
}

useEffect(() => {
refresh().catch((error) => setMessage(error.message)).finally(() => setLoading(false));
}, []);

async function handleSubmit(event: FormEvent) {
event.preventDefault();
if (!store) return;
const numericPrice = Number(price);
const numericStock = Number(stock);
if (!Number.isFinite(numericPrice) || numericPrice <= 0 || !Number.isInteger(numericStock) || numericStock < 0) {
setMessage('Enter a valid price and stock quantity.');
return;
}

setSaving(true);
setMessage('');
try {
  await createTradeProduct({
    store_id: store.id,
    title,
    description,
    category,
    price: numericPrice,
    stock_quantity: numericStock,
    image_url: imageUrl || undefined,
    condition,
  });
  setTitle('');
  setDescription('');
  setPrice('');
  setStock('1');
  setImageUrl('');
  await refresh();
  setMessage('Product listed successfully.');
} catch (error) {
  setMessage(error instanceof Error ? error.message : 'Could not list product.');
} finally {
  setSaving(false);
}

}

async function toggleProduct(product: TradeProduct) {
try {
await updateTradeProduct(product.id, { is_active: !product.is_active });
await refresh();
} catch (error) {
setMessage(error instanceof Error ? error.message : 'Could not update product.');
}
}

if (loading) return <main className="marketplace-page"><p>Loading seller centre...</p></main>;

if (!store) {
return (
<main className="marketplace-page trade-empty">
<PackagePlus size={36} />
<h2>Set up your store first</h2>
<p>You need a store before you can publish products.</p>
<Link to="/naijatrade/store">Create my store</Link>
</main>
);
}

return (
<main className="marketplace-page trade-form-page">
<span className="marketplace-eyebrow">SELLER CENTRE</span>
<h1>Manage products</h1>
<form className="trade-form" onSubmit={handleSubmit}>
<h2>List a new product</h2>
<label>Product name<input required minLength={2} maxLength={140} value={title} onChange={(e) => setTitle(e.target.value)} /></label>
<label>Description<textarea rows={4} maxLength={5000} value={description} onChange={(e) => setDescription(e.target.value)} /></label>
<label>Category
<select value={category} onChange={(e) => setCategory(e.target.value)}>
{['Electronics', 'Fashion', 'Phones', 'Home & Living', 'Beauty', 'Food', 'Building Materials', 'Other'].map((item) => <option key={item}>{item}</option>)}
</select>
</label>
<div className="trade-form-row">
<label>Price (₦)<input required type="number" min="1" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} /></label>
<label>Stock<input required type="number" min="0" step="1" value={stock} onChange={(e) => setStock(e.target.value)} /></label>
</div>
<label>Product image URL<input type="url" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="https://..." /></label>
<label>Condition
<select value={condition} onChange={(e) => setCondition(e.target.value as typeof condition)}>
<option value="new">New</option><option value="used">Used</option><option value="refurbished">Refurbished</option>
</select>
</label>
<button className="trade-buy-button" disabled={saving}>{saving ? 'Publishing...' : 'Publish product'}</button>
{message && <p role="status">{message}</p>}
</form>

  <section className="trade-listing-section">
    <h2>Your listed products ({products.length})</h2>
    <div className="trade-seller-list">
      {products.map((product) => (
        <article key={product.id} className="trade-seller-row">
          <div><strong>{product.title}</strong><p>₦{Number(product.price).toLocaleString('en-NG')} · {product.stock_quantity} in stock</p></div>
          <button type="button" onClick={() => toggleProduct(product)}>
            {product.is_active ? 'Hide listing' : 'Publish listing'}
          </button>
        </article>
      ))}
    </div>
  </section>
</main>

);
}
