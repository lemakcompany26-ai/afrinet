import { useEffect, useState } from "react";
import {
  Wallet,
  CalendarCheck,
  ShoppingBag,
  Search,
  BriefcaseBusiness,
  MessageCircle,
  ArrowDownToLine,
  RefreshCw,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { requireSupabase } from "../../lib/supabase";
import { getMyBookings } from "../../lib/marketplace";
import { getTradeOrders } from "../../lib/trade";
import { formatNairaFromKobo } from "../format";
import WorkspaceShell from "../components/WorkspaceShell";
import WorkspaceStatCard from "../components/WorkspaceStatCard";
import WorkspaceActionCard from "../components/WorkspaceActionCard";
import { getWorkspaceGreeting } from "../role";

export default function CustomerDashboard() {
  const { user, profile } = useAuth();

  const [balance, setBalance] = useState(0);
  const [bookings, setBookings] = useState(0);
  const [orders, setOrders] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadDashboard() {
    if (!user) {
      setError("Please sign in to view your dashboard.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const db = requireSupabase();

      const [walletResult, bookingResult, orderResult] =
        await Promise.all([
          db
            .from("wallet_accounts")
            .select("available_kobo")
            .eq("user_id", user.id)
            .maybeSingle(),
          getMyBookings(),
          getTradeOrders(),
        ]);

      if (walletResult.error) throw walletResult.error;

      setBalance(Number(walletResult.data?.available_kobo || 0));
      setBookings(bookingResult.length);
      setOrders(orderResult.filter((item) => item.buyer_id === user.id).length);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "We could not load your dashboard."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadDashboard();
  }, [user?.id]);

  return (
    <WorkspaceShell
      role="customer"
      title="CUSTOMER ACCOUNT"
      greeting={getWorkspaceGreeting(profile?.full_name)}
      avatarUrl={profile?.avatar_url}
    >
      {error && <div className="afr-workspace-error">{error}</div>}

      <section className="afr-workspace-section">
        <div className="afr-workspace-section-heading">
          <div>
            <h2>Your overview</h2>
            <p>A quick look at your AFRINET activity.</p>
          </div>

          <button
            type="button"
            onClick={() => void loadDashboard()}
            disabled={loading}
            aria-label="Refresh dashboard"
            style={{
              display: "grid",
              placeItems: "center",
              width: 38,
              height: 38,
              color: "#c084fc",
              border: "1px solid rgba(192,132,252,.2)",
              borderRadius: 11,
              background: "#1a1323",
            }}
          >
            <RefreshCw size={16} />
          </button>
        </div>

        {loading ? (
          <div className="afr-workspace-loading">Loading your account...</div>
        ) : (
          <div className="afr-workspace-grid">
            <WorkspaceStatCard
              label="Available wallet"
              value={formatNairaFromKobo(balance)}
              detail="Your available balance"
              icon={<Wallet size={19} />}
              tone="green"
            />
            <WorkspaceStatCard
              label="Bookings"
              value={String(bookings)}
              detail="Your service bookings"
              icon={<CalendarCheck size={19} />}
              tone="blue"
            />
            <WorkspaceStatCard
              label="Orders"
              value={String(orders)}
              detail="Your marketplace orders"
              icon={<ShoppingBag size={19} />}
              tone="orange"
            />
            <WorkspaceStatCard
              label="Account"
              value="Active"
              detail="Customer workspace"
              icon={<BriefcaseBusiness size={19} />}
            />
          </div>
        )}
      </section>

      <section className="afr-workspace-section">
        <div className="afr-workspace-section-heading">
          <div>
            <h2>Explore AFRINET</h2>
            <p>Find services and products around you.</p>
          </div>
        </div>

        <div className="afr-workspace-action-grid">
          <WorkspaceActionCard
            title="Find a professional"
            description="Explore services and connect with skilled professionals."
            to="/naijafix"
            icon={<Search size={20} />}
            tone="blue"
          />
          <WorkspaceActionCard
            title="Shop products"
            description="Discover products from approved AFRINET sellers."
            to="/naijatrade"
            icon={<ShoppingBag size={20} />}
            tone="green"
          />
          <WorkspaceActionCard
            title="Fund wallet"
            description="Add funds to your AFRINET wallet."
            to="/wallet/fund"
            icon={<ArrowDownToLine size={20} />}
            tone="orange"
          />
          <WorkspaceActionCard
            title="Messages"
            description="Continue conversations with sellers and professionals."
            to="/inbox"
            icon={<MessageCircle size={20} />}
          />
        </div>
      </section>

      <section className="afr-workspace-section">
        <div className="afr-workspace-panel">
          <div className="afr-workspace-section-heading">
            <div>
              <h2>Account shortcuts</h2>
              <p>Keep track of your activity.</p>
            </div>
          </div>

          <p style={{ color: "#a99bb9", fontSize: 12, lineHeight: 1.7 }}>
            Your bookings, purchases, wallet activity and conversations are
            available from your AFRINET workspace.
          </p>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            <Link className="afrinet-secondary-action" to="/bookings">
              My bookings
            </Link>
            <Link className="afrinet-secondary-action" to="/trade/orders">
              My orders
            </Link>
            <Link className="afrinet-secondary-action" to="/wallet">
              Wallet history
            </Link>
          </div>
        </div>
      </section>
    </WorkspaceShell>
  );
}
