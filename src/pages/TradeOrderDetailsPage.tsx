import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PackageCheck, Truck } from 'lucide-react';
import { getTradeOrder, updateTradeOrderStatus } from '../lib/trade';
import type { TradeOrder, TradeOrderStatus } from '../types/trade';

export default function TradeOrderDetailsPage() {
const { id = '' } = useParams();
const [order, setOrder] = useState<TradeOrder | null>(null);
const [loading, setLoading] = useState(true);
const [busy, setBusy] = useState(false);
const [error, setError] = useState('');

async function refresh() {
const result = await getTradeOrder(id);
setOrder(result);
}

useEffect(() => {
refresh()
.catch((err) => setError(err.message))
.finally(() => setLoading(false));
}, [id]);

async function changeStatus(status: TradeOrderStatus) {
setBusy(true);
setError('');
try {
await updateTradeOrderStatus(id, status);
await refresh();
} catch (err) {
setError(err instanceof Error ? err.message : 'Could not update order.');
} finally {
setBusy(false);
}
}

if (loading) return <main className="marketplace-page"><p>Loading order...</p></main>;
if (!order) return <main className="marketplace-page"><p className="trade-error">{error || 'Order not found or access denied.'}</p><Link to="/naijatrade/orders">Back to orders</Link></main>;

const items = order.trade_order_items ?? [];

return (
<main className="marketplace-page trade-form-page">
<Link to="/naijatrade/orders" className="trade-back-link">← All orders</Link>
<span className="marketplace-eyebrow">ORDER TRACKING</span>
<h1>Order #{order.id.slice(0, 8).toUpperCase()}</h1>
<div className="trade-order-status-panel">
<PackageCheck size={24} />
<strong className={"trade-status ${order.status}"}>{order.status}</strong>
<p>Placed {new Date(order.created_at).toLocaleString('en-NG')}</p>
</div>

  <section className="trade-form">
    <h2>Products</h2>
    {items.map((item) => (
      <div className="trade-order-item" key={item.id}>
        <div><strong>{item.product_title}</strong><p>Quantity: {item.quantity}</p></div>
        <strong>₦{Number(item.line_total).toLocaleString('en-NG')}</strong>
      </div>
    ))}
    <div className="trade-order-total"><span>Order total</span><strong>₦{Number(order.total_amount).toLocaleString('en-NG')}</strong></div>
  </section>

  <section className="trade-form">
    <h2><Truck size={19} /> Delivery details</h2>
    <p>{order.delivery_name}</p>
    <p>{order.delivery_phone}</p>
    <p>{order.delivery_address}</p>
    {order.buyer_note && <p>Note: {order.buyer_note}</p>}
  </section>

  <section className="trade-form">
    <h2>Update order</h2>
    <div className="trade-order-controls">
      {order.status === 'pending' && <button disabled={busy} onClick={() => changeStatus('confirmed')}>Confirm</button>}
      {order.status === 'confirmed' && <button disabled={busy} onClick={() => changeStatus('processing')}>Start processing</button>}
      {order.status === 'processing' && <button disabled={busy} onClick={() => changeStatus('shipped')}>Mark shipped</button>}
      {order.status === 'shipped' && <button disabled={busy} onClick={() => changeStatus('delivered')}>Mark delivered</button>}
      {order.status === 'pending' && <button disabled={busy} onClick={() => changeStatus('cancelled')}>Cancel order</button>}
    </div>
    <small>Only the buyer or seller permitted by the database can make an allowed status change.</small>
    {error && <p className="trade-error" role="alert">{error}</p>}
  </section>
</main>

);
}
