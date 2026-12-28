import { FormEvent, useEffect, useState } from 'react';
import { Store } from 'lucide-react';
import { getMyTradeStore, saveTradeStore } from '../lib/trade';
import type { TradeStore } from '../types/trade';

export default function TradeStorePage() {
const [store, setStore] = useState<TradeStore | null>(null);
const [name, setName] = useState('');
const [description, setDescription] = useState('');
const [location, setLocation] = useState('');
const [loading, setLoading] = useState(true);
const [saving, setSaving] = useState(false);
const [message, setMessage] = useState('');

useEffect(() => {
getMyTradeStore()
.then((item) => {
setStore(item);
setName(item?.store_name ?? '');
setDescription(item?.description ?? '');
setLocation(item?.location ?? '');
})
.catch((error) => setMessage(error.message))
.finally(() => setLoading(false));
}, []);

async function handleSubmit(event: FormEvent) {
event.preventDefault();
setSaving(true);
setMessage('');
try {
const saved = await saveTradeStore({
store_name: name,
description,
location,
});
setStore(saved);
setMessage('Your store details have been saved.');
} catch (error) {
setMessage(error instanceof Error ? error.message : 'Could not save your store.');
} finally {
setSaving(false);
}
}

if (loading) return <main className="marketplace-page"><p>Loading your store...</p></main>;

return (
<main className="marketplace-page trade-form-page">
<div className="trade-form-heading">
<Store size={28} />
<span className="marketplace-eyebrow">SELLER CENTRE</span>
<h1>{store ? 'Manage your store' : 'Open your AFRINET store'}</h1>
<p>Set up your business profile so customers can identify your store.</p>
</div>

  <form className="trade-form" onSubmit={handleSubmit}>
    <label>Store name
      <input required minLength={2} maxLength={100} value={name} onChange={(e) => setName(e.target.value)} placeholder="Your business or store name" />
    </label>
    <label>About your store
      <textarea maxLength={3000} rows={4} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe the products you sell..." />
    </label>
    <label>Store location
      <input maxLength={180} value={location} onChange={(e) => setLocation(e.target.value)} placeholder="City, state or area" />
    </label>
    <button className="trade-buy-button" disabled={saving}>
      {saving ? 'Saving...' : 'Save store'}
    </button>
    {message && <p role="status">{message}</p>}
  </form>
</main>

);
}
