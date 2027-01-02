
import { useCallback, useEffect, useState } from "react";
import {
  Wallet,
  CalendarCheck,
  ShoppingBag,
  Search,
  MessageCircle,
  ArrowDownToLine,
  RefreshCw,
  ArrowUpRight,
  Eye,
  EyeOff,
  Package,
  MapPin,
  Clock3,
  Sparkles,
  ChevronRight,
  ShieldCheck,
  BriefcaseBusiness,
} from "lucide-react";
import { Link } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import { requireSupabase } from "../../lib/supabase";
import {
  getMyBookings,
  getFixServices,
} from "../../lib/marketplace";
import { getTradeOrders, getTradeProducts } from "../../lib/trade";

import type { FixBooking, FixService } from "../../types/marketplace";
import type { TradeOrder, TradeProduct } from "../../types/trade";

import { formatNaira, formatNairaFromKobo, formatWorkspaceDate } from "../format";
import { getWorkspaceGreeting } from "../role";

import WorkspaceShell from "../components/WorkspaceShell";
import WorkspaceStatCard from "../components/WorkspaceStatCard";
import WorkspaceActionCard from "../components/WorkspaceActionCard";

export default function CustomerDashboard() {
  const { user, profile } = useAuth();

  const [balance, setBalance] = useState(0);
  const [bookings, setBookings] = useState<FixBooking[]>([]);
  const [orders, setOrders] = useState<TradeOrder[]>([]);
  const [services, setServices] = useState<FixService[]>([]);
  const [products, setProducts] = useState<TradeProduct[]>([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showBalance, setShowBalance] = useState(true);
  const [dashboardError, setDashboardError] = useState("");

  const loadDashboard = useCallback(async () => {
    if (!user) {
      setDashboardError("Please sign in to view your customer dashboard.");
      setLoading(false);
      return;
    }

    setDashboardError("");
    setRefreshing(true);

    try {
      const db = requireSupabase();

      const results = await Promise.allSettled([
        db
          .from("wallet_accounts")
          .select("available_kobo")
          .eq("user_id", user.id)
          .maybeSingle(),

        getMyBookings(),
        getTradeOrders(),
        getFixServices("", ""),
        getTradeProducts("", ""),
      ]);

      const walletResult = results[0];
      const bookingResult = results[1];
      const orderResult = results[2];
      const serviceResult = results[3];
      const productResult = results[4];

      if (walletResult.status === "fulfilled") {
        if (walletResult.value.error) {
          throw walletResult.value.error;
        }

        setBalance(Number(walletResult.value.data?.available_kobo || 0));
      } else {
        throw walletResult.reason;
      }

      if (bookingResult.status === "fulfilled") {
        setBookings(bookingResult.value);
      } else {
        setBookings([]);
      }

      if (orderResult.status === "fulfilled") {
        setOrders(
          orderResult.value.filter((order) => order.buyer_id === user.id)
        );
      } else {
        setOrders([]);
      }

      if (serviceResult.status === "fulfilled") {
        setServices(serviceResult.value.slice(0, 4));
      } else {
        setServices([]);
      }

      if (productResult.status === "fulfilled") {
        setProducts(productResult.value.slice(0, 4));
      } else {
        setProducts([]);
      }
    } catch (error) {
      setDashboardError(
        error instanceof Error
          ? error.message
          : "We could not load your wallet information."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const pendingBookings = bookings.filter(
    (booking) => booking.status === "pending"
  ).length;

  const activeOrders = orders.filter(
    (order) =>
      !["delivered", "cancelled"].includes(order.status)
  ).length;

  const recentBookings = bookings.slice(0, 3);
  const recentOrders = orders.slice(0, 3);

  return (
    <WorkspaceShell
      role="customer"
      title="CUSTOMER WORKSPACE"
      greeting={getWorkspaceGreeting(profile?.full_name)}
      avatarUrl={profile?.avatar_url}
    >
      <style>{`
        .afr-customer-dashboard {
          display:flex;
          flex-direction:column;
          gap:23px;
        }

        .afr-customer-wallet {
          position:relative;
          overflow:hidden;
          padding:20px;
          border:1px solid rgba(192,132,252,.3);
          border-radius:21px;
          background:
            radial-gradient(circle at 90% 10%,rgba(192,132,252,.24),transparent 35%),
            linear-gradient(135deg,#34204e,#1c1230 65%,#171020);
          box-shadow:0 18px 40px rgba(0,0,0,.2);
        }

        .afr-customer-wallet:after {
          content:"";
          position:absolute;
          width:170px;
          height:170px;
          right:-85px;
          bottom:-105px;
          border:1px solid rgba(216,180,254,.16);
          border-radius:50%;
          box-shadow:0 0 0 22px rgba(216,180,254,.035),
                     0 0 0 45px rgba(216,180,254,.025);
          pointer-events:none;
        }

        .afr-customer-wallet-top {
          display:flex;
          justify-content:space-between;
          align-items:center;
          gap:12px;
        }

        .afr-customer-wallet-label {
          display:flex;
          align-items:center;
          gap:8px;
          color:#e9d5ff;
          font-size:11px;
          font-weight:800;
        }

        .afr-customer-wallet-eye {
          display:grid;
          place-items:center;
          width:34px;
          height:34px;
          color:#f3e8ff;
          border:1px solid rgba(255,255,255,.16);
          border-radius:10px;
          background:rgba(255,255,255,.08);
          cursor:pointer;
        }

        .afr-customer-wallet-amount {
          margin:15px 0 5px;
          color:#fff;
          font-size:clamp(27px,7vw,36px);
          font-weight:950;
          letter-spacing:-1.5px;
          overflow-wrap:anywhere;
        }

        .afr-customer-wallet-caption {
          color:#c4b5d5;
          font-size:10px;
        }

        .afr-customer-wallet-actions {
          display:flex;
          flex-wrap:wrap;
          gap:9px;
          margin-top:19px;
        }

        .afr-customer-wallet-actions a {
          display:inline-flex;
          align-items:center;
          justify-content:center;
          gap:7px;
          min-height:39px;
          padding:0 13px;
          border-radius:11px;
          color:#241332;
          background:#d8b4fe;
          text-decoration:none;
          font-size:10px;
          font-weight:900;
        }

        .afr-customer-wallet-actions a.secondary {
          color:#f3e8ff;
          border:1px solid rgba(255,255,255,.2);
          background:rgba(255,255,255,.07);
        }

        .afr-customer-section {
          min-width:0;
        }

        .afr-customer-section-heading {
          display:flex;
          align-items:center;
          justify-content:space-between;
          gap:12px;
          margin-bottom:13px;
        }

        .afr-customer-section-heading h2 {
          margin:0;
          color:#fff;
          font-size:16px;
          letter-spacing:-.3px;
        }

        .afr-customer-section-heading p {
          margin:5px 0 0;
          color:#9f91ad;
          font-size:10px;
        }

        .afr-customer-section-heading a {
          display:inline-flex;
          align-items:center;
          gap:3px;
          color:#c084fc;
          text-decoration:none;
          white-space:nowrap;
          font-size:10px;
          font-weight:850;
        }

        .afr-customer-metric-grid {
          display:grid;
          grid-template-columns:repeat(2,minmax(0,1fr));
          gap:10px;
        }

        .afr-customer-shortcuts {
          display:grid;
          grid-template-columns:repeat(2,minmax(0,1fr));
          gap:10px;
        }

        .afr-customer-shortcut {
          display:flex;
          align-items:center;
          gap:11px;
          min-width:0;
          padding:13px 11px;
          color:#fff;
          text-decoration:none;
          border:1px solid rgba(192,132,252,.16);
          border-radius:15px;
          background:linear-gradient(145deg,#21172d,#15101d);
        }

        .afr-customer-shortcut-icon {
          display:grid;
          place-items:center;
          flex:0 0 37px;
          width:37px;
          height:37px;
          color:#c084fc;
          border-radius:11px;
          background:rgba(168,85,247,.15);
        }

        .afr-customer-shortcut strong {
          display:block;
          font-size:10px;
        }

        .afr-customer-shortcut small {
          display:block;
          margin-top:4px;
          color:#9f91ad;
          font-size:9px;
          line-height:1.4;
        }

        .afr-customer-list {
          display:flex;
          flex-direction:column;
          gap:9px;
        }

        .afr-customer-list-item {
          display:flex;
          align-items:center;
          gap:11px;
          min-width:0;
          padding:12px;
          border:1px solid rgba(192,132,252,.13);
          border-radius:14px;
          background:#17111f;
        }

        .afr-customer-list-icon {
          display:grid;
          place-items:center;
          flex:0 0 38px;
          width:38px;
          height:38px;
          color:#c084fc;
          border-radius:12px;
          background:rgba(168,85,247,.13);
        }

        .afr-customer-list-copy {
          flex:1;
          min-width:0;
        }

        .afr-customer-list-copy strong {
          display:block;
          overflow:hidden;
          color:#f8f4fc;
          font-size:11px;
          text-overflow:ellipsis;
          white-space:nowrap;
        }

        .afr-customer-list-copy small {
          display:block;
          margin-top:5px;
          color:#9688a3;
          font-size:9px;
        }

        .afr-customer-status {
          flex:0 0 auto;
          padding:5px 7px;
          border-radius:20px;
          color:#e9d5ff;
          background:rgba(168,85,247,.14);
          font-size:8px;
          font-weight:850;
          text-transform:capitalize;
        }

        .afr-customer-status.success {
          color:#bef264;
          background:rgba(132,204,22,.12);
        }

        .afr-customer-status.danger {
          color:#fca5a5;
          background:rgba(239,68,68,.12);
        }

        .afr-customer-status.info {
          color:#93c5fd;
          background:rgba(59,130,246,.13);
        }

        .afr-customer-discovery-grid {
          display:grid;
          grid-template-columns:repeat(2,minmax(0,1fr));
          gap:10px;
        }

        .afr-customer-discovery-card {
          overflow:hidden;
          min-width:0;
          color:#fff;
          border:1px solid rgba(192,132,252,.14);
          border-radius:15px;
          background:#191321;
          text-decoration:none;
        }

        .afr-customer-discovery-image {
          display:grid;
          place-items:center;
          height:115px;
          overflow:hidden;
          color:#c084fc;
          background:linear-gradient(135deg,#2a1c3a,#17101f);
        }

        .afr-customer-discovery-image img {
          width:100%;
          height:100%;
          object-fit:cover;
        }

        .afr-customer-discovery-content {
          padding:10px;
        }

        .afr-customer-discovery-content small {
          display:block;
          overflow:hidden;
          color:#b994e7;
          font-size:8px;
          font-weight:850;
          text-overflow:ellipsis;
          white-space:nowrap;
          text-transform:uppercase;
        }

        .afr-customer-discovery-content strong {
          display:block;
          overflow:hidden;
          margin-top:5px;
          color:#fff;
          font-size:10px;
          text-overflow:ellipsis;
          white-space:nowrap;
        }

        .afr-customer-discovery-content p {
          overflow:hidden;
          margin:6px 0 0;
          color:#a99bb9;
          font-size:9px;
          text-overflow:ellipsis;
          white-space:nowrap;
        }

        .afr-customer-empty {
          padding:18px 13px;
          color:#a99bb9;
          border:1px dashed rgba(192,132,252,.2);
          border-radius:14px;
          background:rgba(30,20,42,.5);
          text-align:center;
          font-size:10px;
          line-height:1.6;
        }

        .afr-customer-error {
          padding:12px;
          color:#fecaca;
          border:1px solid rgba(248,113,113,.25);
          border-radius:12px;
          background:rgba(127,29,29,.15);
          font-size:11px;
        }

        .afr-customer-refresh {
          display:grid;
          place-items:center;
          width:35px;
          height:35px;
          color:#c084fc;
          border:1px solid rgba(192,132,252,.2);
          border-radius:10px;
          background:#1a1323;
          cursor:pointer;
        }

        .afr-customer-refresh:disabled {
          opacity:.5;
          cursor:wait;
        }

        .afr-customer-promo {
          display:flex;
          align-items:center;
          gap:13px;
          padding:15px;
          border:1px solid rgba(132,204,22,.17);
          border-radius:16px;
          background:linear-gradient(120deg,rgba(101,163,13,.1),rgba(30,20,42,.75));
        }

        .afr-customer-promo-icon {
          display:grid;
          place-items:center;
          flex:0 0 40px;
          width:40px;
          height:40px;
          color:#bef264;
          border-radius:12px;
          background:rgba(132,204,22,.13);
        }

        .afr-customer-promo strong {
          display:block;
          color:#eaffc3;
          font-size:11px;
        }

        .afr-customer-promo p {
          margin:5px 0 0;
          color:#a9b99a;
          font-size:9px;
          line-height:1.5;
        }

        @media(min-width:700px) {
          .afr-customer-metric-grid {
            grid-template-columns:repeat(4,minmax(0,1fr));
          }

          .afr-customer-shortcuts {
            grid-template-columns:repeat(4,minmax(0,1fr));
          }

          .afr-customer-discovery-grid {
            grid-template-columns:repeat(4,minmax(0,1fr));
          }

          .afr-customer-discovery-image {
            height:155px;
          }
        }
      `}</style>

      <div className="afr-customer-dashboard">
        {dashboardError && (
          <div className="afr-customer-error" role="alert">
            {dashboardError}
          </div>
        )}

        {/* Wallet overview */}
        <section className="afr-customer-wallet">
          <div className="afr-customer-wallet-top">
            <div className="afr-customer-wallet-label">
              <Wallet size={16} />
              AFRINET WALLET
            </div>

            <button
              type="button"
              className="afr-customer-wallet-eye"
              onClick={() => setShowBalance((value) => !value)}
              aria-label={showBalance ? "Hide wallet balance" : "Show wallet balance"}
            >
              {showBalance ? <Eye size={16} /> : <EyeOff size={16} />}
            </button>
          </div>

          <div className="afr-customer-wallet-amount">
            {loading
              ? "Loading..."
              : showBalance
                ? formatNairaFromKobo(balance)
                : "₦ ••••••"}
          </div>

          <div className="afr-customer-wallet-caption">
            Available spending balance
          </div>

          <div className="afr-customer-wallet-actions">
            <Link to="/wallet/fund">
              <ArrowDownToLine size={15} />
              Add money
            </Link>

            <Link to="/wallet" className="secondary">
              Wallet history
              <ArrowUpRight size={14} />
            </Link>
          </div>
        </section>

        {/* Activity overview */}
        <section className="afr-customer-section">
          <div className="afr-customer-section-heading">
            <div>
              <h2>Your overview</h2>
              <p>Stay updated on your AFRINET activity.</p>
            </div>

            <button
              type="button"
              className="afr-customer-refresh"
              onClick={() => void loadDashboard()}
              disabled={refreshing}
              aria-label="Refresh dashboard"
            >
              <RefreshCw size={15} />
            </button>
          </div>

          <div className="afr-customer-metric-grid">
            <WorkspaceStatCard
              label="Bookings"
              value={String(bookings.length)}
              detail={`${pendingBookings} awaiting response`}
              icon={<CalendarCheck size={19} />}
              tone="blue"
            />

            <WorkspaceStatCard
              label="Orders"
              value={String(orders.length)}
              detail={`${activeOrders} active orders`}
              icon={<ShoppingBag size={19} />}
              tone="orange"
            />

            <WorkspaceStatCard
              label="Wallet"
              value={loading ? "..." : showBalance ? formatNairaFromKobo(balance) : "Hidden"}
              detail="Available balance"
              icon={<Wallet size={19} />}
              tone="green"
            />

            <WorkspaceStatCard
              label="Account"
              value="Active"
              detail="Customer workspace"
              icon={<ShieldCheck size={19} />}
              tone="purple"
            />
          </div>
        </section>

        {/* Quick actions */}
        <section className="afr-customer-section">
          <div className="afr-customer-section-heading">
            <div>
              <h2>Quick access</h2>
              <p>Everything you need, one tap away.</p>
            </div>
          </div>

          <div className="afr-customer-shortcuts">
            <Link to="/naijafix" className="afr-customer-shortcut">
              <span className="afr-customer-shortcut-icon">
                <Search size={18} />
              </span>
              <span>
                <strong>Find a pro</strong>
                <small>Discover skilled people</small>
              </span>
            </Link>

            <Link to="/naijatrade" className="afr-customer-shortcut">
              <span className="afr-customer-shortcut-icon" style={{ color: "#a3e635" }}>
                <ShoppingBag size={18} />
              </span>
              <span>
                <strong>Shop products</strong>
                <small>Explore local sellers</small>
              </span>
            </Link>

            <Link to="/inbox" className="afr-customer-shortcut">
              <span className="afr-customer-shortcut-icon" style={{ color: "#60a5fa" }}>
                <MessageCircle size={18} />
              </span>
              <span>
                <strong>Messages</strong>
                <small>Your conversations</small>
              </span>
            </Link>

            <Link to="/bookings" className="afr-customer-shortcut">
              <span className="afr-customer-shortcut-icon" style={{ color: "#fb923c" }}>
                <CalendarCheck size={18} />
              </span>
              <span>
                <strong>My bookings</strong>
                <small>Manage appointments</small>
              </span>
            </Link>
          </div>
        </section>

        {/* Recent bookings */}
        <section className="afr-customer-section">
          <div className="afr-customer-section-heading">
            <div>
              <h2>Recent bookings</h2>
              <p>Your latest professional service requests.</p>
            </div>

            <Link to="/bookings">
              View all <ChevronRight size={14} />
            </Link>
          </div>

          {loading ? (
            <div className="afr-customer-empty">Loading bookings...</div>
          ) : recentBookings.length === 0 ? (
            <div className="afr-customer-empty">
              <CalendarCheck size={22} />
              <p>You haven't made a booking yet.</p>
              <Link to="/naijafix">Explore professionals</Link>
            </div>
          ) : (
            <div className="afr-customer-list">
              {recentBookings.map((booking) => (
                <div className="afr-customer-list-item" key={booking.id}>
                  <span className="afr-customer-list-icon">
                    <BriefcaseBusiness size={18} />
                  </span>

                  <div className="afr-customer-list-copy">
                    <strong>
                      {booking.service?.title || "Professional service"}
                    </strong>
                    <small>
                      <Clock3 size={11} style={{ verticalAlign: "middle" }} />
                      {" "}
                      {formatWorkspaceDate(booking.scheduled_date)}
                    </small>
                  </div>

                  <span
                    className={`afr-customer-status ${
                      booking.status === "completed"
                        ? "success"
                        : booking.status === "rejected" || booking.status === "cancelled"
                          ? "danger"
                          : booking.status === "accepted"
                            ? "info"
                            : ""
                    }`}
                  >
                    {booking.status.replace("_", " ")}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Recent orders */}
        <section className="afr-customer-section">
          <div className="afr-customer-section-heading">
            <div>
              <h2>Recent orders</h2>
              <p>Track your NaijaTrade purchases.</p>
            </div>

            <Link to="/trade/orders">
              View all <ChevronRight size={14} />
            </Link>
          </div>

          {loading ? (
            <div className="afr-customer-empty">Loading orders...</div>
          ) : recentOrders.length === 0 ? (
            <div className="afr-customer-empty">
              <Package size={22} />
              <p>Your purchases will appear here.</p>
              <Link to="/naijatrade">Explore NaijaTrade</Link>
            </div>
          ) : (
            <div className="afr-customer-list">
              {recentOrders.map((order) => (
                <Link
                  key={order.id}
                  to={`/trade/order/${order.id}`}
                  className="afr-customer-list-item"
                  style={{ textDecoration: "none" }}
                >
                  <span className="afr-customer-list-icon">
                    <Package size={18} />
                  </span>

                  <div className="afr-customer-list-copy">
                    <strong>
                      Order #{order.id.slice(0, 8).toUpperCase()}
                    </strong>
                    <small>
                      {formatWorkspaceDate(order.created_at)}
                      {" · "}
                      {formatNaira(order.total_amount)}
                    </small>
                  </div>

                  <span
                    className={`afr-customer-status ${
                      order.status === "delivered"
                        ? "success"
                        : order.status === "cancelled"
                          ? "danger"
                          : order.status === "shipped"
                            ? "info"
                            : ""
                    }`}
                  >
                    {order.status}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Service discovery */}
        <section className="afr-customer-section">
          <div className="afr-customer-section-heading">
            <div>
              <h2>Discover professionals</h2>
              <p>Explore approved services on NaijaFix.</p>
            </div>

            <Link to="/naijafix">
              Explore <ChevronRight size={14} />
            </Link>
          </div>

          {services.length === 0 ? (
            <div className="afr-customer-empty">
              New professional services will appear here when available.
            </div>
          ) : (
            <div className="afr-customer-discovery-grid">
              {services.map((service) => (
                <Link
                  key={service.id}
                  to="/naijafix"
                  className="afr-customer-discovery-card"
                >
                  <div className="afr-customer-discovery-image">
                    {service.image_url ? (
                      <img src={service.image_url} alt={service.title} loading="lazy" />
                    ) : (
                      <BriefcaseBusiness size={32} />
                    )}
                  </div>

                  <div className="afr-customer-discovery-content">
                    <small>{service.category}</small>
                    <strong>{service.title}</strong>
                    <p>
                      {service.price != null
                        ? `${formatNaira(service.price)}${
                            service.price_type === "hourly" ? " / hour" : ""
                          }`
                        : "Request a quote"}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Product discovery */}
        <section className="afr-customer-section">
          <div className="afr-customer-section-heading">
            <div>
              <h2>Popular finds</h2>
              <p>Products from approved AFRINET sellers.</p>
            </div>

            <Link to="/naijatrade">
              Shop all <ChevronRight size={14} />
            </Link>
          </div>

          {products.length === 0 ? (
            <div className="afr-customer-empty">
              Approved products will appear here when sellers publish listings.
            </div>
          ) : (
            <div className="afr-customer-discovery-grid">
              {products.map((product) => (
                <Link
                  key={product.id}
                  to={`/naijatrade/product/${product.id}`}
                  className="afr-customer-discovery-card"
                >
                  <div className="afr-customer-discovery-image">
                    {product.image_url ? (
                      <img src={product.image_url} alt={product.title} loading="lazy" />
                    ) : (
                      <ShoppingBag size={32} />
                    )}
                  </div>

                  <div className="afr-customer-discovery-content">
                    <small>{product.category}</small>
                    <strong>{product.title}</strong>
                    <p>{formatNaira(product.price)}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Trust / support */}
        <section className="afr-customer-promo">
          <span className="afr-customer-promo-icon">
            <Sparkles size={20} />
          </span>
          <div>
            <strong>Your AFRINET experience</strong>
            <p>
              Keep your wallet secure and manage your purchases and bookings
              from one convenient workspace.
            </p>
          </div>
        </section>
      </div>
    </WorkspaceShell>
  );
}
