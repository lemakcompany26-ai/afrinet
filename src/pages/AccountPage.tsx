import type { ComponentType } from "react";
import "../styles/role-account.css";
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  BriefcaseBusiness,
  ShoppingBag,
  Wrench,
  CalendarDays,
  Wallet,
  Store,
  UserRound,
  Bell,
  ShieldCheck,
  MessageCircle,
  RefreshCw,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import {
  defaultAccountSettings,
  getRoleAccountData,
  saveAccountSettings,
  type AccountSettings,
} from "../lib/roleAccounts";

type ActionCardProps = {
  to: string;
  title: string;
  description: string;
  icon: ComponentType<{ size?: number }>;
};

function ActionCard({ to, title, description, icon: Icon }: ActionCardProps) {
  return (
    <Link to={to} className="dashboard-action-card">
      <span className="action-icon"><Icon size={23} /></span>
      <h3>{title}</h3>
      <p>{description}</p>
      <span className="action-link">
        Open <ArrowUpRight size={16} />
      </span>
    </Link>
  );
}

export default function AccountPage() {
  const { user, profile } = useAuth();

  const role = profile?.account_role ?? "customer";
  const firstName =
    profile?.full_name?.trim().split(/\s+/)[0] || "there";

  const [settings, setSettings] =
    useState<AccountSettings>(defaultAccountSettings);

  const [details, setDetails] =
    useState<Record<string, unknown> | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const loadAccount = useCallback(async () => {
    if (!user) return;

    setLoading(true);

    try {
      const result = await getRoleAccountData(user.id, role);

      setDetails(result.details);
      setSettings({
        ...defaultAccountSettings,
        ...result.settings,
        account_role: role,
      });
    } catch (error) {
      console.error("AFRINET account data could not load:", error);
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to load account details."
      );
    } finally {
      setLoading(false);
    }
  }, [user, role]);

  useEffect(() => {
    void loadAccount();
  }, [loadAccount]);

  function changeSetting<K extends keyof AccountSettings>(
    key: K,
    value: AccountSettings[K]
  ) {
    setSettings((current) => ({
      ...current,
      [key]: value,
    }));
  }

  async function saveSettings() {
    if (!user) return;

    setSaving(true);
    setMessage("");

    try {
      await saveAccountSettings(user.id, role, settings);
      setMessage("Your account settings have been saved.");
    } catch (error) {
      console.error("AFRINET settings save failed:", error);
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to save your settings."
      );
    } finally {
      setSaving(false);
    }
  }

  const roleName =
    role === "professional"
      ? "Professional"
      : role === "seller"
        ? "Reseller"
        : role === "both"
          ? "Professional and Reseller"
          : "Customer";

  return (
    <div className="dashboard-page">
      <section className="dashboard-welcome">
        <div>
          <span className="section-kicker">
            {roleName.toUpperCase()} WORKSPACE
          </span>

          <h1>Welcome back, {firstName}.</h1>

          <p>
            {role === "professional"
              ? "Manage your professional services, work requests, clients and earnings."
              : role === "seller"
                ? "Manage your storefront, products, inventory, orders and business."
                : role === "both"
                  ? "Manage your professional services and your reseller business."
                  : "Discover trusted professionals, shop products and manage your personal activity."}
          </p>
        </div>

        <div className="welcome-symbol">A</div>
      </section>

      <section className="dashboard-section">
        <div className="section-heading">
          <div>
            <span className="section-kicker">ACCOUNT TYPE</span>
            <h2>{roleName} dashboard</h2>
          </div>

          <span className="account-role-label">{roleName}</span>
        </div>

        {loading ? (
          <p>Loading your account information...</p>
        ) : (
          <div className="dashboard-action-grid">
            {role === "customer" && (
              <>
                <ActionCard
                  to="/naijafix"
                  title="Find professionals"
                  description="Find electricians, mechanics, lawyers and other service providers."
                  icon={Wrench}
                />
                <ActionCard
                  to="/naijatrade"
                  title="Shop products"
                  description="Discover products, stores and sellers."
                  icon={ShoppingBag}
                />
                <ActionCard
                  to="/bookings"
                  title="My bookings"
                  description="Track service requests and booking activity."
                  icon={CalendarDays}
                />
                <ActionCard
                  to="/naijatrade/orders"
                  title="My orders"
                  description="Review your marketplace purchases."
                  icon={ShoppingBag}
                />
                <ActionCard
                  to="/wallet"
                  title="My wallet"
                  description="View your wallet and transaction activity."
                  icon={Wallet}
                />
                <ActionCard
                  to="/wallet/fund"
                  title="Fund wallet"
                  description="Open the existing wallet funding page."
                  icon={Wallet}
                />
              </>
            )}

            {role === "professional" && (
              <>
                <ActionCard
                  to="/professional/services"
                  title="My services"
                  description="Manage your professional service listings."
                  icon={BriefcaseBusiness}
                />
                <ActionCard
                  to="/professional/services/new"
                  title="Add a service"
                  description="Create a new service listing for review."
                  icon={Wrench}
                />
                <ActionCard
                  to="/bookings"
                  title="Work requests and bookings"
                  description="Review your incoming service requests and bookings."
                  icon={CalendarDays}
                />
                <ActionCard
                  to="/freelancer/payout"
                  title="My payouts"
                  description="Open your existing professional payout page."
                  icon={Wallet}
                />
                <ActionCard
                  to="/wallet"
                  title="My wallet"
                  description="View your wallet and transactions."
                  icon={Wallet}
                />
                <ActionCard
                  to="/inbox"
                  title="Client messages"
                  description="Communicate with customers."
                  icon={MessageCircle}
                />
              </>
            )}

            {role === "seller" && (
              <>
                <ActionCard
                  to="/seller/store"
                  title="My storefront"
                  description="Manage your NaijaTrade business storefront."
                  icon={Store}
                />
                <ActionCard
                  to="/seller/products"
                  title="My products"
                  description="Add, edit and manage submitted products."
                  icon={ShoppingBag}
                />
                <ActionCard
                  to="/naijatrade/orders"
                  title="Customer orders"
                  description="Review marketplace orders."
                  icon={ShoppingBag}
                />
                <ActionCard
                  to="/freelancer/payout"
                  title="My payouts"
                  description="Open the existing payout page for eligible earnings."
                  icon={Wallet}
                />
                <ActionCard
                  to="/wallet"
                  title="Business wallet"
                  description="View wallet and transaction activity."
                  icon={Wallet}
                />
                <ActionCard
                  to="/inbox"
                  title="Customer messages"
                  description="Communicate with your customers."
                  icon={MessageCircle}
                />
              </>
            )}

            {role === "both" && (
              <>
                <ActionCard
                  to="/professional/services"
                  title="Professional services"
                  description="Manage your work and service listings."
                  icon={BriefcaseBusiness}
                />
                <ActionCard
                  to="/bookings"
                  title="Work bookings"
                  description="Manage customer service requests."
                  icon={CalendarDays}
                />
                <ActionCard
                  to="/seller/store"
                  title="Business storefront"
                  description="Manage your reseller storefront."
                  icon={Store}
                />
                <ActionCard
                  to="/seller/products"
                  title="Business products"
                  description="Manage your product listings."
                  icon={ShoppingBag}
                />
                <ActionCard
                  to="/freelancer/payout"
                  title="Payouts"
                  description="Open your existing payout page."
                  icon={Wallet}
                />
                <ActionCard
                  to="/wallet"
                  title="My wallet"
                  description="View wallet and transaction activity."
                  icon={Wallet}
                />
              </>
            )}
          </div>
        )}
      </section>

      {details && (
        <section className="dashboard-section">
          <div className="section-heading">
            <div>
              <span className="section-kicker">SAVED INFORMATION</span>
              <h2>Your account details</h2>
            </div>
          </div>

          <div className="dashboard-action-card">
            {Object.entries(details)
              .filter(([key, value]) =>
                key !== "user_id" &&
                key !== "updated_at" &&
                value !== null &&
                value !== ""
              )
              .map(([key, value]) => (
                <div
                  key={key}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: 16,
                    padding: "10px 0",
                    borderBottom: "1px solid rgba(255,255,255,.08)",
                  }}
                >
                  <strong style={{ textTransform: "capitalize" }}>
                    {key.replaceAll("_", " ")}
                  </strong>
                  <span style={{ textAlign: "right", opacity: 0.75 }}>
                    {Array.isArray(value)
                      ? value.join(", ")
                      : String(value)}
                  </span>
                </div>
              ))}
          </div>
        </section>
      )}

      <section className="dashboard-section">
        <div className="section-heading">
          <div>
            <span className="section-kicker">PERSONAL PREFERENCES</span>
            <h2>Your account settings</h2>
          </div>
          <ShieldCheck size={24} />
        </div>

        <div className="dashboard-action-card">
          <label className="account-setting-row">
            <span>
              <Bell size={18} />
              Email notifications
            </span>
            <input
              type="checkbox"
              checked={settings.email_notifications}
              onChange={(event) =>
                changeSetting("email_notifications", event.target.checked)
              }
            />
          </label>

          <label className="account-setting-row">
            <span>
              <Bell size={18} />
              Push notifications
            </span>
            <input
              type="checkbox"
              checked={settings.push_notifications}
              onChange={(event) =>
                changeSetting("push_notifications", event.target.checked)
              }
            />
          </label>

          <label className="account-setting-row">
            <span>
              <Bell size={18} />
              Marketing notifications
            </span>
            <input
              type="checkbox"
              checked={settings.marketing_notifications}
              onChange={(event) =>
                changeSetting("marketing_notifications", event.target.checked)
              }
            />
          </label>

          <label className="account-setting-row">
            <span>
              <MessageCircle size={18} />
              Allow direct messages
            </span>
            <input
              type="checkbox"
              checked={settings.allow_direct_messages}
              onChange={(event) =>
                changeSetting("allow_direct_messages", event.target.checked)
              }
            />
          </label>

          <label className="account-setting-select">
            Profile visibility
            <select
              value={settings.profile_visibility}
              onChange={(event) =>
                changeSetting(
                  "profile_visibility",
                  event.target.value as AccountSettings["profile_visibility"]
                )
              }
            >
              <option value="public">Public</option>
              <option value="members">AFRINET members</option>
              <option value="private">Private</option>
            </select>
          </label>

          {message && (
            <p className="social-message" role="status">{message}</p>
          )}

          <button
            type="button"
            className="social-primary-button"
            onClick={saveSettings}
            disabled={saving}
          >
            {saving ? "Saving settings..." : "Save my settings"}
          </button>

          <button
            type="button"
            className="onboarding-back"
            onClick={() => void loadAccount()}
            disabled={loading || saving}
            style={{ marginTop: 10 }}
          >
            <RefreshCw size={16} />
            Refresh account
          </button>
        </div>
      </section>

      <section className="dashboard-section">
        <div className="section-heading">
          <div>
            <span className="section-kicker">ACCOUNT PROFILE</span>
            <h2>Personal information</h2>
          </div>
        </div>

        <div className="dashboard-action-grid">
          <ActionCard
            to="/profile"
            title="Edit profile"
            description="Update your name, username, photo and public profile."
            icon={UserRound}
          />
          <ActionCard
            to="/inbox"
            title="Messages"
            description="Open your AFRINET conversations."
            icon={MessageCircle}
          />
          <ActionCard
            to="/notifications"
            title="Notifications"
            description="View your AFRINET notifications."
            icon={Bell}
          />
        </div>
      </section>
    </div>
  );
}
