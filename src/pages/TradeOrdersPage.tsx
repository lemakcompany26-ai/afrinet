import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, ShoppingBag } from 'lucide-react';
import { getTradeOrders } from '../lib/trade';
import type { TradeOrder } from '../types/trade';

export default function TradeOrdersPage() {
const [orders, setOrders] = useState<TradeOrder[]>([]);
const [loading, setLoading] = useState(true);
const [error, setError] = useState('');

useEffect(() => {
getTradeOrders()
.then(setOrders)
.catch((err) => setError(err.message))
.finally(() => setLoading(false));
}, []);

return (
<main className="marketplace-page">
<span className="marketplace-eyebrow">YOUR AFRINET ACTIVITY</span>
<h1>Orders</h1>
<p>Track purchases and manage orders for products you sell.</p>

  {loading && <p>Loading orders...</p>}
  {error && <p className="trade-error">{error}</p>}
  {!loading && !error && orders.length === 0 && (
    <div className="trade-empty">
      <ShoppingBag size={36} />
      <h2>No orders yet</h2>
      <p>Your purchases and incoming seller orders will appear here.</p>
      <Link to="/naijatrade">Explore products</Link>
    </div>
  )}

  <div className="trade-orders-list">
    {orders.map((order) => (
      <Link to={`/naijatrade/orders/${order.id}`} className="trade-order-card" key={order.id}>
        <div className="trade-order-icon"><Package size={22} /></div>
        <div className="trade-order-main">
          <strong>Order #{order.id.slice(0, 8).toUpperCase()}</strong>
          <span>{order.trade_order_items?.length ?? 0} item(s)</span>
          <small>{new Date(order.created_at).toLocaleString('en-NG')}</small>
        </div>
        <div className="trade-order-side">
          <strong>₦{Number(order.total_amount).toLocaleString('en-NG')}</strong>
          <span className={`trade-status ${order.status}`}>{order.status}</span>
        </div>
      </Link>
    ))}
  </div>
</main>

);
}
