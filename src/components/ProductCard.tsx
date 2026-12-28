import { Link } from 'react-router-dom';
import { MapPin, Package } from 'lucide-react';
import type { TradeProduct } from '../types/trade';

interface Props {
product: TradeProduct;
}

export default function ProductCard({ product }: Props) {
const store = product.trade_stores;

return (
<Link to={"/naijatrade/product/${product.id}"} className="trade-product-card">
<div className="trade-product-image">
{product.image_url ? (
<img src={product.image_url} alt={product.title} loading="lazy" />
) : (
<Package size={38} />
)}
<span className="trade-condition">{product.condition}</span>
</div>

  <div className="trade-product-info">
    <h3>{product.title}</h3>
    <strong>₦{Number(product.price).toLocaleString('en-NG')}</strong>
    <p className="trade-store-name">{store?.store_name ?? 'AFRINET seller'}</p>
    {store?.location && (
      <small><MapPin size={13} /> {store.location}</small>
    )}
    <small>{product.stock_quantity} available</small>
  </div>
</Link>

);
}
