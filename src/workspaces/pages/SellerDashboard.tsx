import { useEffect, useState } from "react";
import {
  Store,
  Package,
  ShoppingBag,
  Wallet,
  Plus,
  MessageCircle,
  RefreshCw,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { requireSupabase } from "../../lib/supabase";
import { getMyTradeProducts, getTradeOrders } from "../../lib/trade";
import type { TradeOrder, TradeProduct } from "../../types/trade";
import { formatNairaFromKobo, getStatusTone } from "../format";
import WorkspaceShell from "../components/WorkspaceShell";
import WorkspaceStatCard from "../components/WorkspaceStatCard";
import WorkspaceActionCard from "../components/WorkspaceActionCard";
import { getWorkspaceGreeting } from "../role";

export default function SellerDashboard() {
  const { user, profile } = useAuth();

  const [products, setProducts] = useState<TradeProduct[]>([]);
  const [orders, setOrders] = useState<TradeOrder[]>([]);
  const [availableKobo, setAvailableKobo] = useState(0);
  const [pendingKobo, setPendingKobo] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadDashboard() {
    if (!user) {
      setError("Please sign in to view your seller workspace.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const db = requireSupabase();

      const [productRows, orderRows, walletResult] =
        await Promise.all([
          getMyTradeProducts(),
          getTradeOrders(),
          db
            .from("wallet_accounts")
            .select("available_kobo,pending_kobo")
            .eq("user_id", user.id)
            .maybeSingle(),
        ]);

      if (walletResult.error) throw walletResult.error;

      const sellerOrders = orderRows.filter((order) =>
        order.trade_order_items?.some(
          (item) => item.seller_id === user.id
        )
      );

      setProducts(productRows);
      setOrders(sellerOrders);
      setAvailableKobo(Number(walletResult.data?.available_kobo || 0));
      setPendingKobo(Number(walletResult.data?.pending_kobo || 0));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "We could not load your seller workspace."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadDashboard();
  }, [user?.id]);

  const approvedProducts = products.filter(
    (product) =>
      product.is_active && product.verification_status === "approved"
  );

  const pendingProducts = products.filter(
    (product) => product.verification_status === "pending"
  );

  return (
    <WorkspaceShell
      role="seller"
      title="SELLER ACCOUNT"
      greeting={getWorkspaceGreeting(profile?.full_name)}
      avatarUrl={profile?.avatar_url}
    >
      {error && <div className="afr-workspace-error">{error}</div>}

      <section className="afr-workspace-section">
        <div className="afr-workspace-section-heading">
          <div>
            <h2>Store overview</h2>
            <p>Monitor your products, orders and earnings.</p>
          </div>

          <button
            type="button"
            onClick={() => void loadDashboard()}
            disabled={loading}
            aria-label="Refresh dashboard"
            className="afr-workspace-icon-button"
          >
            <RefreshCw size={16} />
          </button>
        </div>

        {loading ? (
          <div className="afr-workspace-loading">
            Loading your store information...
          </div>
        ) : (
          <div className="afr-workspace-grid">
            <WorkspaceStatCard
              label="Available funds"
              value={formatNairaFromKobo(availableKobo)}
              detail="Available wallet balance"
              icon={<Wallet size={19} />}
              tone="green"
            />
            <WorkspaceStatCard
              label="Pending funds"
              value={formatNairaFromKobo(pendingKobo)}
              detail="Funds not yet available"
              icon={<Wallet size={19} />}
              tone="orange"
            />
            <WorkspaceStatCard
              label="Approved products"
              value={String(approvedProducts.length)}
              detail={`${pendingProducts.length} pending review`}
              icon={<Package size={19} />}
              tone="blue"
            />
            <WorkspaceStatCard
              label="Orders"
              value={String(orders.length)}
              detail="Orders containing your products"
              icon={<ShoppingBag size={19} />}
            />
          </div>
        )}
      </section>

      <section className="afr-workspace-section">
        <div className="afr-workspace-section-heading">
          <div>
            <h2>Manage your business</h2>
            <p>Everything you need to operate your AFRINET store.</p>
          </div>
        </div>

        <div className="afr-workspace-action-grid">
          <WorkspaceActionCard
            title="Add a product"
            description="Create a product listing for NaijaTrade."
            to="/seller/products/new"
            icon={<Plus size={20} />}
            tone="green"
          />
          <WorkspaceActionCard
            title="Manage products"
            description="Edit stock, prices and product listings."
            to="/seller/products"
            icon={<Package size={20} />}
            tone="blue"
          />
          <WorkspaceActionCard
            title="Store settings"
            description="Manage your storefront details and location."
            to="/seller/store"
            icon={<Store size={20} />}
            tone="orange"
          />
          <WorkspaceActionCard
            title="Customer messages"
            description="Respond to customer enquiries."
            to="/inbox"
            icon={<MessageCircle size={20} />}
          />
        </div>
      </section>

      <section className="afr-workspace-section">
        <div className="afr-workspace-panel">
          <div className="afr-workspace-section-heading">
            <div>
              <h2>Recent orders</h2>
              <p>Orders containing products from your store.</p>
            </div>
            <Link to="/trade/orders">View all</Link>
          </div>

          {loading ? (
            <div className="afr-workspace-loading">Loading orders...</div>
          ) : orders.length === 0 ? (
            <p style={{ color: "#a99bb9", fontSize: 12 }}>
              No orders for your products yet. Approved products can appear
              publicly on NaijaTrade.
            </p>
          ) : (
            <div style={{ display: "grid", gap: 10 }}>
              {orders.slice(0, 5).map((order) => (
                <Link
                  key={order.id}
                  to={`/trade/order/${order.id}`}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 10,
                    padding: "12px 0",
                    color: "#fff",
                    textDecoration: "none",
                    borderBottom: "1px solid rgba(192,132,252,.12)",
                  }}
                >
                  <span style={{ minWidth: 0 }}>
                    <strong style={{ display: "block", fontSize: 12 }}>
                      Order #{order.id.slice(0, 8)}
                    </strong>
                    <small style={{ color: "#a99bb9", fontSize: 10 }}>
                      {order.trade_order_items?.length || 0} item(s)
                    </small>
                  </span>
                  <span className={`afr-workspace-status ${getStatusTone(order.status)}`}>
                    {order.status}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="afr-workspace-section">
        <div className="afr-workspace-panel">
          <h2 style={{ margin: "0 0 8px", fontSize: 15 }}>
            Seller earnings and payouts
          </h2>
          <p style={{ margin: 0, color: "#a99bb9", fontSize: 11, lineHeight: 1.7 }}>
            Pending funds remain separate from available funds. Customer
            confirmation and the platform's settlement rules determine when
            eligible order proceeds become available.
          </p>
          <Link
            to="/freelancer/payout"
            className="afrinet-secondary-action"
            style={{ display: "inline-flex", marginTop: 15 }}
          >
            Open payout centre
          </Link>
        </div>
      </section>
    </WorkspaceShell>
  );
}
