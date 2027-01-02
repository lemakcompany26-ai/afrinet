import { useEffect, useState } from "react";
import {
  BriefcaseBusiness,
  CalendarCheck,
  Wallet,
  Plus,
  MessageCircle,
  UserRound,
  ArrowUpRight,
  RefreshCw,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { requireSupabase } from "../../lib/supabase";
import {
  getMyProfessionalServices,
  getProviderBookings,
} from "../../lib/marketplace";
import type { FixBooking, FixService } from "../../types/marketplace";
import { formatNairaFromKobo, getStatusTone } from "../format";
import WorkspaceShell from "../components/WorkspaceShell";
import WorkspaceStatCard from "../components/WorkspaceStatCard";
import WorkspaceActionCard from "../components/WorkspaceActionCard";
import { getWorkspaceGreeting } from "../role";

export default function ProfessionalDashboard() {
  const { user, profile } = useAuth();

  const [services, setServices] = useState<FixService[]>([]);
  const [bookings, setBookings] = useState<FixBooking[]>([]);
  const [availableKobo, setAvailableKobo] = useState(0);
  const [pendingKobo, setPendingKobo] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadDashboard() {
    if (!user) {
      setError("Please sign in to view your professional workspace.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const db = requireSupabase();

      const [serviceRows, bookingRows, walletResult] =
        await Promise.all([
          getMyProfessionalServices(),
          getProviderBookings(),
          db
            .from("wallet_accounts")
            .select("available_kobo,pending_kobo")
            .eq("user_id", user.id)
            .maybeSingle(),
        ]);

      if (walletResult.error) throw walletResult.error;

      setServices(serviceRows);
      setBookings(bookingRows);
      setAvailableKobo(Number(walletResult.data?.available_kobo || 0));
      setPendingKobo(Number(walletResult.data?.pending_kobo || 0));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "We could not load your professional workspace."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadDashboard();
  }, [user?.id]);

  const pendingBookings = bookings.filter(
    (booking) => booking.status === "pending"
  ).length;

  const approvedServices = services.filter(
    (service) =>
      service.is_active && service.verification_status === "approved"
  ).length;

  return (
    <WorkspaceShell
      role="professional"
      title="PROFESSIONAL ACCOUNT"
      greeting={getWorkspaceGreeting(profile?.full_name)}
      avatarUrl={profile?.avatar_url}
    >
      {error && <div className="afr-workspace-error">{error}</div>}

      <section className="afr-workspace-section">
        <div className="afr-workspace-section-heading">
          <div>
            <h2>Professional overview</h2>
            <p>Manage your services, requests and earnings.</p>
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
            Loading professional information...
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
              label="Active services"
              value={String(approvedServices)}
              detail={`${services.length} total listings`}
              icon={<BriefcaseBusiness size={19} />}
              tone="blue"
            />
            <WorkspaceStatCard
              label="New requests"
              value={String(pendingBookings)}
              detail="Bookings awaiting your response"
              icon={<CalendarCheck size={19} />}
            />
          </div>
        )}
      </section>

      <section className="afr-workspace-section">
        <div className="afr-workspace-section-heading">
          <div>
            <h2>Grow your professional business</h2>
            <p>Manage your public profile and services.</p>
          </div>
        </div>

        <div className="afr-workspace-action-grid">
          <WorkspaceActionCard
            title="Create a service"
            description="Add a new service or professional package."
            to="/professional/services/new"
            icon={<Plus size={20} />}
            tone="green"
          />
          <WorkspaceActionCard
            title="Manage services"
            description="Review your listings and their approval status."
            to="/professional/services"
            icon={<BriefcaseBusiness size={20} />}
            tone="blue"
          />
          <WorkspaceActionCard
            title="Booking requests"
            description="Review customer requests and job schedules."
            to="/bookings"
            icon={<CalendarCheck size={20} />}
            tone="orange"
          />
          <WorkspaceActionCard
            title="Professional profile"
            description="Manage your public profile and portfolio."
            to="/professional/profile"
            icon={<UserRound size={20} />}
          />
        </div>
      </section>

      <section className="afr-workspace-section">
        <div className="afr-workspace-panel">
          <div className="afr-workspace-section-heading">
            <div>
              <h2>Recent booking requests</h2>
              <p>Your latest customer activity.</p>
            </div>
            <Link to="/bookings">View all</Link>
          </div>

          {loading ? (
            <div className="afr-workspace-loading">Loading bookings...</div>
          ) : bookings.length === 0 ? (
            <p style={{ color: "#a99bb9", fontSize: 12 }}>
              You do not have booking requests yet. Approved services can be
              discovered by customers on NaijaFix.
            </p>
          ) : (
            <div style={{ display: "grid", gap: 10 }}>
              {bookings.slice(0, 4).map((booking) => (
                <div
                  key={booking.id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 12,
                    padding: "12px 0",
                    borderBottom: "1px solid rgba(192,132,252,.12)",
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <strong style={{ display: "block", fontSize: 12 }}>
                      {booking.service?.title || "Service booking"}
                    </strong>
                    <small style={{ color: "#a99bb9", fontSize: 10 }}>
                      {booking.scheduled_date} · {booking.scheduled_time}
                    </small>
                  </div>
                  <span
                    className={`afr-workspace-status ${getStatusTone(booking.status)}`}
                  >
                    {booking.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="afr-workspace-section">
        <div className="afr-workspace-panel">
          <h2 style={{ margin: "0 0 8px", fontSize: 15 }}>
            Your professional earnings
          </h2>
          <p style={{ margin: 0, color: "#a99bb9", fontSize: 11, lineHeight: 1.7 }}>
            Earnings and pending funds are shown separately. Funds subject to
            customer completion confirmation should not be treated as
            withdrawable until they become available.
          </p>
          <Link
            to="/freelancer/payout"
            className="afrinet-secondary-action"
            style={{ display: "inline-flex", marginTop: 15 }}
          >
            Payout centre <ArrowUpRight size={15} />
          </Link>
        </div>
      </section>

      <div style={{ display: "none" }}>
        <MessageCircle />
      </div>
    </WorkspaceShell>
  );
}
