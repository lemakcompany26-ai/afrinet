
import { useCallback, useEffect, useState } from "react";
import {
  Wallet,
  BriefcaseBusiness,
  CalendarCheck,
  Plus,
  MessageCircle,
  UserRound,
  RefreshCw,
  ArrowUpRight,
  Clock3,
  CheckCircle2,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import { Link } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import { requireSupabase } from "../../lib/supabase";
import {
  getMyProfessionalServices,
  getProviderBookings,
} from "../../lib/marketplace";
import type { FixBooking, FixService } from "../../types/marketplace";

import {
  formatNaira,
  formatNairaFromKobo,
  formatWorkspaceDate,
  getStatusTone,
} from "../format";

import { getWorkspaceGreeting } from "../role";
import WorkspaceShell from "../components/WorkspaceShell";
import WorkspaceStatCard from "../components/WorkspaceStatCard";
import WorkspaceActionCard from "../components/WorkspaceActionCard";

export default function ProfessionalDashboard() {
  const { user, profile } = useAuth();

  const [services, setServices] = useState<FixService[]>([]);
  const [bookings, setBookings] = useState<FixBooking[]>([]);
  const [availableKobo, setAvailableKobo] = useState(0);
  const [pendingKobo, setPendingKobo] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    if (!user) {
      setError("Please sign in to access your professional workspace.");
      setLoading(false);
      return;
    }

    setError("");
    setRefreshing(true);

    try {
      const db = requireSupabase();

      const results = await Promise.all([
        getMyProfessionalServices(),
        getProviderBookings(),
        db
          .from("wallet_accounts")
          .select("available_kobo,pending_kobo")
          .eq("user_id", user.id)
          .maybeSingle(),
      ]);

      const [serviceRows, bookingRows, walletResult] = results;

      if (walletResult.error) {
        throw walletResult.error;
      }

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
      setRefreshing(false);
    }
  }, [user]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const approvedServices = services.filter(
    (service) =>
      service.is_active &&
      service.verification_status === "approved"
  );

  const pendingServices = services.filter(
    (service) =>
      service.verification_status === "pending"
  );

  const inactiveServices = services.filter(
    (service) => !service.is_active
  );

  const pendingBookings = bookings.filter(
    (booking) => booking.status === "pending"
  );

  const acceptedBookings = bookings.filter(
    (booking) => booking.status === "accepted"
  );

  const completedBookings = bookings.filter(
    (booking) => booking.status === "completed"
  );

  const recentBookings = bookings.slice(0, 5);
  const recentServices = services.slice(0, 4);

  return (
    <WorkspaceShell
      role="professional"
      title="PROFESSIONAL WORKSPACE"
      greeting={getWorkspaceGreeting(profile?.full_name)}
      avatarUrl={profile?.avatar_url}
    >
      <style>{`
        .afr-pro-dashboard {
          display:flex;
          flex-direction:column;
          gap:23px;
        }

        .afr-pro-earnings {
          position:relative;
          overflow:hidden;
          padding:20px;
          border:1px solid rgba(192,132,252,.28);
          border-radius:21px;
          background:
            radial-gradient(circle at 90% 5%,rgba(192,132,252,.2),transparent 35%),
            linear-gradient(135deg,#34204e,#1c1230 65%,#171020);
          box-shadow:0 18px 40px rgba(0,0,0,.2);
        }

        .afr-pro-earnings-top {
          display:flex;
          align-items:center;
          justify-content:space-between;
          gap:10px;
        }

        .afr-pro-earnings-label {
          display:flex;
          align-items:center;
          gap:8px;
          color:#e9d5ff;
          font-size:11px;
          font-weight:850;
        }

        .afr-pro-earnings-tag {
          padding:6px 9px;
          color:#bef264;
          border:1px solid rgba(163,230,53,.2);
          border-radius:20px;
          background:rgba(132,204,22,.1);
          font-size:9px;
          font-weight:850;
        }

        .afr-pro-earnings-amount {
          margin:16px 0 5px;
          color:#fff;
          font-size:clamp(27px,7vw,36px);
          font-weight:950;
          letter-spacing:-1.5px;
          overflow-wrap:anywhere;
        }

        .afr-pro-earnings-caption {
          color:#c4b5d5;
          font-size:10px;
        }

        .afr-pro-earnings-bottom {
          display:grid;
          grid-template-columns:1fr 1fr;
          gap:10px;
          margin-top:20px;
        }

        .afr-pro-earnings-mini {
          padding:11px;
          border:1px solid rgba(255,255,255,.1);
          border-radius:12px;
          background:rgba(255,255,255,.055);
        }

        .afr-pro-earnings-mini small {
          display:block;
          color:#c4b5d5;
          font-size:9px;
        }

        .afr-pro-earnings-mini strong {
          display:block;
          margin-top:6px;
          color:#fff;
          font-size:14px;
        }

        .afr-pro-section {
          min-width:0;
        }

        .afr-pro-heading {
          display:flex;
          align-items:center;
          justify-content:space-between;
          gap:12px;
          margin-bottom:13px;
        }

        .afr-pro-heading h2 {
          margin:0;
          color:#fff;
          font-size:16px;
          letter-spacing:-.3px;
        }

        .afr-pro-heading p {
          margin:5px 0 0;
          color:#9f91ad;
          font-size:10px;
        }

        .afr-pro-heading a {
          display:inline-flex;
          align-items:center;
          gap:3px;
          color:#c084fc;
          text-decoration:none;
          white-space:nowrap;
          font-size:10px;
          font-weight:850;
        }

        .afr-pro-metrics {
          display:grid;
          grid-template-columns:repeat(2,minmax(0,1fr));
          gap:10px;
        }

        .afr-pro-quick-grid {
          display:grid;
          grid-template-columns:repeat(2,minmax(0,1fr));
          gap:10px;
        }

        .afr-pro-list {
          display:grid;
          gap:9px;
        }

        .afr-pro-list-item {
          display:flex;
          align-items:center;
          gap:11px;
          min-width:0;
          padding:12px;
          border:1px solid rgba(192,132,252,.13);
          border-radius:14px;
          background:#17111f;
        }

        .afr-pro-list-icon {
          display:grid;
          place-items:center;
          flex:0 0 39px;
          width:39px;
          height:39px;
          color:#c084fc;
          border-radius:12px;
          background:rgba(168,85,247,.13);
        }

        .afr-pro-list-copy {
          flex:1;
          min-width:0;
        }

        .afr-pro-list-copy strong {
          display:block;
          overflow:hidden;
          color:#fff;
          font-size:11px;
          text-overflow:ellipsis;
          white-space:nowrap;
        }

        .afr-pro-list-copy small {
          display:block;
          margin-top:5px;
          color:#9f91ad;
          font-size:9px;
        }

        .afr-pro-status {
          flex:0 0 auto;
          padding:5px 8px;
          border-radius:20px;
          color:#e9d5ff;
          background:rgba(168,85,247,.13);
          font-size:8px;
          font-weight:850;
          text-transform:capitalize;
        }

        .afr-pro-status.success {
          color:#bef264;
          background:rgba(132,204,22,.12);
        }

        .afr-pro-status.danger {
          color:#fca5a5;
          background:rgba(239,68,68,.12);
        }

        .afr-pro-status.info {
          color:#93c5fd;
          background:rgba(59,130,246,.13);
        }

        .afr-pro-empty {
          padding:18px 13px;
          color:#a99bb9;
          border:1px dashed rgba(192,132,252,.2);
          border-radius:14px;
          background:rgba(30,20,42,.5);
          text-align:center;
          font-size:10px;
          line-height:1.6;
        }

        .afr-pro-empty a {
          display:inline-block;
          margin-top:8px;
          color:#c084fc;
          text-decoration:none;
          font-weight:850;
        }

        .afr-pro-error {
          padding:12px;
          color:#fecaca;
          border:1px solid rgba(248,113,113,.25);
          border-radius:12px;
          background:rgba(127,29,29,.15);
          font-size:11px;
        }

        .afr-pro-refresh {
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

        .afr-pro-refresh:disabled {
          opacity:.5;
          cursor:wait;
        }

        .afr-pro-trust {
          display:flex;
          align-items:flex-start;
          gap:11px;
          padding:14px;
          border:1px solid rgba(132,204,22,.17);
          border-radius:15px;
          background:linear-gradient(120deg,rgba(101,163,13,.1),rgba(30,20,42,.75));
        }

        .afr-pro-trust-icon {
          display:grid;
          place-items:center;
          flex:0 0 37px;
          width:37px;
          height:37px;
          color:#bef264;
          border-radius:11px;
          background:rgba(132,204,22,.13);
        }

        .afr-pro-trust strong {
          display:block;
          color:#eaffc3;
          font-size:10px;
        }

        .afr-pro-trust p {
          margin:5px 0 0;
          color:#a9b99a;
          font-size:9px;
          line-height:1.6;
        }

        @media(min-width:700px) {
          .afr-pro-metrics {
            grid-template-columns:repeat(4,minmax(0,1fr));
          }

          .afr-pro-quick-grid {
            grid-template-columns:repeat(4,minmax(0,1fr));
          }
        }
      `}</style>

      <div className="afr-pro-dashboard">
        {error && (
          <div className="afr-pro-error" role="alert">
            {error}
          </div>
        )}

        {/* Earnings overview */}
        <section className="afr-pro-earnings">
          <div className="afr-pro-earnings-top">
            <div className="afr-pro-earnings-label">
              <Wallet size={16} />
              PROFESSIONAL EARNINGS
            </div>

            <span className="afr-pro-earnings-tag">
              <TrendingUp size={11} style={{ verticalAlign: "middle" }} />
              {" "}Earnings overview
            </span>
          </div>

          <div className="afr-pro-earnings-amount">
            {loading ? "Loading..." : formatNairaFromKobo(availableKobo)}
          </div>

          <div className="afr-pro-earnings-caption">
            Available wallet balance
          </div>

          <div className="afr-pro-earnings-bottom">
            <div className="afr-pro-earnings-mini">
              <small>Pending funds</small>
              <strong>
                {loading ? "..." : formatNairaFromKobo(pendingKobo)}
              </strong>
            </div>

            <div className="afr-pro-earnings-mini">
              <small>Completed bookings</small>
              <strong>{completedBookings.length}</strong>
            </div>
          </div>
        </section>

        {/* Workspace metrics */}
        <section className="afr-pro-section">
          <div className="afr-pro-heading">
            <div>
              <h2>Business overview</h2>
              <p>Track your services and customer requests.</p>
            </div>

            <button
              type="button"
              className="afr-pro-refresh"
              onClick={() => void loadDashboard()}
              disabled={refreshing}
              aria-label="Refresh professional dashboard"
            >
              <RefreshCw size={15} />
            </button>
          </div>

          <div className="afr-pro-metrics">
            <WorkspaceStatCard
              label="Active services"
              value={String(approvedServices.length)}
              detail="Approved and published"
              icon={<BriefcaseBusiness size={19} />}
              tone="green"
            />

            <WorkspaceStatCard
              label="Pending services"
              value={String(pendingServices.length)}
              detail="Awaiting admin review"
              icon={<Clock3 size={19} />}
              tone="orange"
            />

            <WorkspaceStatCard
              label="New requests"
              value={String(pendingBookings.length)}
              detail="Awaiting your response"
              icon={<CalendarCheck size={19} />}
              tone="blue"
            />

            <WorkspaceStatCard
              label="Accepted jobs"
              value={String(acceptedBookings.length)}
              detail="Bookings in progress"
              icon={<CheckCircle2 size={19} />}
              tone="purple"
            />
          </div>
        </section>

        {/* Quick actions */}
        <section className="afr-pro-section">
          <div className="afr-pro-heading">
            <div>
              <h2>Manage your business</h2>
              <p>Your professional tools and workspace shortcuts.</p>
            </div>
          </div>

          <div className="afr-pro-quick-grid">
            <WorkspaceActionCard
              title="Create service"
              description="Add a new service or package."
              to="/professional/services/new"
              icon={<Plus size={20} />}
              tone="green"
            />

            <WorkspaceActionCard
              title="My services"
              description="Manage listings and approval status."
              to="/professional/services"
              icon={<BriefcaseBusiness size={20} />}
              tone="blue"
            />

            <WorkspaceActionCard
              title="Bookings"
              description="Review customer requests and schedules."
              to="/bookings"
              icon={<CalendarCheck size={20} />}
              tone="orange"
            />

            <WorkspaceActionCard
              title="Messages"
              description="Talk with your customers."
              to="/inbox"
              icon={<MessageCircle size={20} />}
            />
          </div>
        </section>

        {/* Booking activity */}
        <section className="afr-pro-section">
          <div className="afr-pro-heading">
            <div>
              <h2>Recent booking requests</h2>
              <p>Keep up with your latest customer activity.</p>
            </div>

            <Link to="/bookings">
              View all <ArrowUpRight size={13} />
            </Link>
          </div>

          {loading ? (
            <div className="afr-pro-empty">Loading booking requests...</div>
          ) : recentBookings.length === 0 ? (
            <div className="afr-pro-empty">
              <CalendarCheck size={23} />
              <p>You have no booking requests yet.</p>
              Customers can find your approved services on NaijaFix.
            </div>
          ) : (
            <div className="afr-pro-list">
              {recentBookings.map((booking) => (
                <div className="afr-pro-list-item" key={booking.id}>
                  <span className="afr-pro-list-icon">
                    <CalendarCheck size={18} />
                  </span>

                  <div className="afr-pro-list-copy">
                    <strong>
                      {booking.service?.title || "Professional service"}
                    </strong>

                    <small>
                      {formatWorkspaceDate(booking.scheduled_date)}
                      {" · "}
                      {booking.scheduled_time}
                    </small>

                    {booking.agreed_price != null && (
                      <small>
                        {formatNaira(booking.agreed_price)}
                      </small>
                    )}
                  </div>

                  <span
                    className={`afr-pro-status ${getStatusTone(booking.status)}`}
                  >
                    {booking.status.replace("_", " ")}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Service management */}
        <section className="afr-pro-section">
          <div className="afr-pro-heading">
            <div>
              <h2>Your service listings</h2>
              <p>Monitor your professional service submissions.</p>
            </div>

            <Link to="/professional/services">
              Manage <ArrowUpRight size={13} />
            </Link>
          </div>

          {loading ? (
            <div className="afr-pro-empty">Loading your services...</div>
          ) : recentServices.length === 0 ? (
            <div className="afr-pro-empty">
              <BriefcaseBusiness size={23} />
              <p>You haven't created a service listing yet.</p>
              <Link to="/professional/services/new">
                Create your first service
              </Link>
            </div>
          ) : (
            <div className="afr-pro-list">
              {recentServices.map((service) => {
                const status =
                  service.verification_status ||
                  (service.is_active ? "approved" : "inactive");

                return (
                  <div className="afr-pro-list-item" key={service.id}>
                    <span className="afr-pro-list-icon">
                      <BriefcaseBusiness size={18} />
                    </span>

                    <div className="afr-pro-list-copy">
                      <strong>{service.title}</strong>
                      <small>
                        {service.category}
                        {" · "}
                        {service.price != null
                          ? formatNaira(service.price)
                          : "Quote required"}
                      </small>
                    </div>

                    <span
                      className={`afr-pro-status ${
                        service.is_active && status === "approved"
                          ? "success"
                          : status === "rejected"
                            ? "danger"
                            : "info"
                      }`}
                    >
                      {status.replace("_", " ")}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {inactiveServices.length > 0 && (
            <p style={{
              margin: "10px 0 0",
              color: "#a99bb9",
              fontSize: 10,
            }}>
              {inactiveServices.length} listing(s) are currently inactive.
              Review them in your services section.
            </p>
          )}
        </section>

        {/* Profile and payout */}
        <section className="afr-pro-section">
          <div className="afr-pro-heading">
            <div>
              <h2>Professional account</h2>
              <p>Keep your public profile and earnings up to date.</p>
            </div>
          </div>

          <div className="afr-pro-quick-grid">
            <WorkspaceActionCard
              title="My profile"
              description="Manage your professional information."
              to="/profile"
              icon={<UserRound size={20} />}
              tone="blue"
            />

            <WorkspaceActionCard
              title="Payout centre"
              description="Review eligible earnings and payout requests."
              to="/freelancer/payout"
              icon={<Wallet size={20} />}
              tone="green"
            />
          </div>
        </section>

        <section className="afr-pro-trust">
          <span className="afr-pro-trust-icon">
            <ShieldCheck size={19} />
          </span>

          <div>
            <strong>Keep your professional profile trusted</strong>
            <p>
              Maintain accurate service information, upload genuine work
              samples and respond promptly to customer requests. New and
              edited listings remain subject to the platform's review rules.
            </p>
          </div>
        </section>
      </div>
    </WorkspaceShell>
  );
}
