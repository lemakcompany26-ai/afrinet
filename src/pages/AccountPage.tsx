
import { useCallback, useEffect, useState, type ComponentType } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Compass,
  CreditCard,
  Heart,
  MessageCircle,
  Package,
  Settings2,
  ShieldCheck,
  ShoppingBag,
  Store,
  UserRound,
  Wallet,
  Wrench,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import {
  defaultAccountSettings,
  getRoleAccountData,
  saveAccountSettings,
  type AccountSettings,
} from "../lib/roleAccounts";

import "../styles/customer-dashboard.css";
import "../styles/role-account.css";

type Role = "customer" | "professional" | "seller" | "both";

type DashboardLinkProps = {
  to: string;
  title: string;
  description: string;
  icon: ComponentType<{ size?: number }>;
  accent?: string;
};

function DashboardLink({
  to,
  title,
  description,
  icon: Icon,
  accent = "violet",
}: DashboardLinkProps) {
  return (
    <Link to={to} className={`customer-action-card accent-${accent}`}>
      <span className="customer-action-icon">
        <Icon size={21} />
      </span>

      <span className="customer-action-copy">
        <strong>{title}</strong>
        <small>{description}</small>
      </span>

      <ArrowUpRight size={17} className="customer-action-arrow" />
    </Link>
  );
}

function getRole(profile: {
  account_role?: string | null;
  account_type?: string | null;
} | null): Role {
  if (
    profile?.account_role === "customer" ||
    profile?.account_role === "professional" ||
    profile?.account_role === "seller" ||
    profile?.account_role === "both"
  ) {
    return profile.account_role;
  }

  if (profile?.account_type === "professional") return "professional";
  if (profile?.account_type === "business") return "seller";
  if (profile?.account_type === "both") return "both";

  return "customer";
}

function RoleDashboard({ role }: { role: Exclude<Role, "customer"> }) {
  const groups = {
    professional: [
      {
        to: "/professional/services",
        title: "My services",
        description: "Manage your professional listings.",
        icon: BriefcaseBusiness,
      },
      {
        to: "/professional/services/new",
        title: "Add a service",
        description: "Submit a new service for review.",
        icon: Wrench,
      },
      {
        to: "/bookings",
        title: "Work requests",
        description: "Manage your customer bookings.",
        icon: CalendarDays,
      },
      {
        to: "/freelancer/payout",
        title: "Payouts",
        description: "Manage your eligible earnings.",
        icon: Wallet,
      },
      {
        to: "/inbox",
        title: "Client messages",
        description: "Chat with your customers.",
        icon: MessageCircle,
      },
      {
        to: "/wallet",
        title: "Wallet",
        description: "View your wallet activity.",
        icon: CreditCard,
      },
    ],
    seller: [
      {
        to: "/seller/store",
        title: "My storefront",
        description: "Manage your NaijaTrade store.",
        icon: Store,
      },
      {
        to: "/seller/products",
        title: "My products",
        description: "Manage your product listings.",
        icon: Package,
      },
      {
        to: "/naijatrade/orders",
        title: "Customer orders",
        description: "Review your marketplace orders.",
        icon: ShoppingBag,
      },
      {
        to: "/freelancer/payout",
        title: "Payouts",
        description: "Manage eligible earnings.",
        icon: Wallet,
      },
      {
        to: "/inbox",
        title: "Customer messages",
        description: "Chat with your customers.",
        icon: MessageCircle,
      },
      {
        to: "/wallet",
        title: "Business wallet",
        description: "View your wallet activity.",
        icon: CreditCard,
      },
    ],
    both: [
      {
        to: "/professional/services",
        title: "Professional services",
        description: "Manage your services.",
        icon: BriefcaseBusiness,
      },
      {
        to: "/bookings",
        title: "Work bookings",
        description: "Manage incoming requests.",
        icon: CalendarDays,
      },
      {
        to: "/seller/store",
        title: "Business storefront",
        description: "Manage your store.",
        icon: Store,
      },
      {
        to: "/seller/products",
        title: "Business products",
        description: "Manage your products.",
        icon: Package,
      },
      {
        to: "/freelancer/payout",
        title: "Payouts",
        description: "Manage eligible earnings.",
        icon: Wallet,
      },
      {
        to: "/wallet",
        title: "Wallet",
        description: "View wallet activity.",
        icon: CreditCard,
      },
    ],
  };

  const title =
    role === "professional"
      ? "Professional workspace"
      : role === "seller"
        ? "Reseller workspace"
        : "Professional and reseller workspace";

  return (
    <div className="customer-dashboard">
      <section className="customer-welcome">
        <div className="customer-welcome-content">
          <span className="customer-eyebrow">AFRINET WORKSPACE</span>
          <h1>{title}</h1>
          <p>Manage your services, business, customers and finances.</p>
        </div>
        <div className="customer-welcome-symbol">A</div>
      </section>

      <section className="customer-section">
        <div className="customer-section-heading">
          <div>
            <span className="customer-eyebrow">YOUR TOOLS</span>
            <h2>Manage your account</h2>
          </div>
        </div>

        <div className="customer-action-grid">
          {groups[role].map((item) => (
            <DashboardLink key={item.to} {...item} />
          ))}
        </div>
      </section>
    </div>
  );
}

export default function AccountPage() {
  const { user, profile } = useAuth();

  const role = getRole(profile);
  const firstName =
    profile?.full_name?.trim().split(/\s+/)[0] || "there";

  const [settings, setSettings] =
    useState<AccountSettings>(defaultAccountSettings);

  const [details, setDetails] =
    useState<Record<string, unknown> | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [showPreferences, setShowPreferences] = useState(false);

  const loadAccount = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const result = await getRoleAccountData(user.id, role);

      setDetails(result.details);

      setSettings({
        ...defaultAccountSettings,
        ...result.settings,
        account_role: role,
      });
    } catch (error) {
      console.error("AFRINET account loading failed:", error);

      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to load your account preferences."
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
      setMessage("Your preferences have been saved successfully.");
    } catch (error) {
      console.error("AFRINET preference update failed:", error);

      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to save your preferences."
      );
    } finally {
      setSaving(false);
    }
  }

  if (role !== "customer") {
    return <RoleDashboard role={role} />;
  }

  return (
    <main className="customer-dashboard">
      {/* Customer welcome */}
      <section className="customer-welcome">
        <div className="customer-welcome-content">
          <span className="customer-eyebrow">
            YOUR PERSONAL AFRINET SPACE
          </span>

          <h1>
            Hello, <span>{firstName}</span>
          </h1>

          <p>
            Discover trusted professionals, shop products, manage your
            bookings and keep everything in one place.
          </p>

          <div className="customer-welcome-actions">
            <Link to="/naijafix" className="customer-primary-button">
              Find a professional <ArrowRight size={16} />
            </Link>

            <Link to="/naijatrade" className="customer-secondary-button">
              Explore products
            </Link>
          </div>
        </div>

        <div className="customer-welcome-art">
          <div className="customer-art-circle">
            <span>A</span>
          </div>
          <div className="customer-art-chip">
            <CheckCircle2 size={15} />
            Your AFRINET account
          </div>
        </div>
      </section>

      {/* Customer shortcuts */}
      <section className="customer-section">
        <div className="customer-section-heading">
          <div>
            <span className="customer-eyebrow">QUICK ACCESS</span>
            <h2>Your everyday services</h2>
            <p>Everything you need to get started.</p>
          </div>
        </div>

        <div className="customer-shortcut-grid">
          <Link to="/naijafix" className="customer-shortcut fix-shortcut">
            <span><Wrench size={22} /></span>
            <strong>NaijaFix</strong>
            <small>Hire skilled professionals</small>
            <ArrowUpRight size={17} />
          </Link>

          <Link to="/naijatrade" className="customer-shortcut trade-shortcut">
            <span><ShoppingBag size={22} /></span>
            <strong>NaijaTrade</strong>
            <small>Shop products and stores</small>
            <ArrowUpRight size={17} />
          </Link>

          <Link to="/wallet" className="customer-shortcut wallet-shortcut">
            <span><Wallet size={22} /></span>
            <strong>My wallet</strong>
            <small>Manage your money</small>
            <ArrowUpRight size={17} />
          </Link>

          <Link to="/bookings" className="customer-shortcut booking-shortcut">
            <span><CalendarDays size={22} /></span>
            <strong>My bookings</strong>
            <small>Track your service requests</small>
            <ArrowUpRight size={17} />
          </Link>
        </div>
      </section>

      {/* Wallet and activity */}
      <section className="customer-feature-grid">
        <article className="customer-wallet-panel">
          <div className="customer-panel-top">
            <span className="customer-eyebrow">AFRINET FINANCIAL CENTRE</span>
            <Wallet size={22} />
          </div>

          <h2>Your wallet</h2>

          <p>
            Fund your account and manage your marketplace payments from
            one secure place.
          </p>

          <div className="customer-wallet-actions">
            <Link to="/wallet" className="customer-wallet-main-button">
              Open wallet <ArrowRight size={16} />
            </Link>

            <Link to="/wallet/fund" className="customer-wallet-secondary-button">
              <CreditCard size={16} /> Fund wallet
            </Link>
          </div>

          <div className="customer-wallet-protection">
            <ShieldCheck size={15} />
            Your wallet activity is linked to your account.
          </div>
        </article>

        <article className="customer-activity-panel">
          <div className="customer-panel-top">
            <span className="customer-eyebrow">YOUR ACTIVITY</span>
            <Clock3 size={20} />
          </div>

          <h2>Stay on top of things</h2>

          <p>Quickly return to your orders, bookings and conversations.</p>

          <Link to="/bookings" className="customer-activity-row">
            <span className="customer-activity-icon"><CalendarDays size={18} /></span>
            <span>
              <strong>Service bookings</strong>
              <small>View your booking activity</small>
            </span>
            <ChevronRight size={17} />
          </Link>

          <Link to="/naijatrade/orders" className="customer-activity-row">
            <span className="customer-activity-icon"><Package size={18} /></span>
            <span>
              <strong>Product orders</strong>
              <small>Track your marketplace purchases</small>
            </span>
            <ChevronRight size={17} />
          </Link>

          <Link to="/inbox" className="customer-activity-row">
            <span className="customer-activity-icon"><MessageCircle size={18} /></span>
            <span>
              <strong>Messages</strong>
              <small>Chat with professionals and sellers</small>
            </span>
            <ChevronRight size={17} />
          </Link>
        </article>
      </section>

      {/* Discover */}
      <section className="customer-section">
        <div className="customer-section-heading">
          <div>
            <span className="customer-eyebrow">EXPLORE AFRINET</span>
            <h2>What would you like to do?</h2>
            <p>Choose a service and continue where you need it.</p>
          </div>
        </div>

        <div className="customer-discovery-grid">
          <Link to="/naijafix" className="customer-discovery-card">
            <div className="customer-discovery-visual fix-visual">
              <Wrench size={34} />
              <span>01</span>
            </div>
            <div className="customer-discovery-copy">
              <span>NAIJAFIX</span>
              <h3>Find the right professional</h3>
              <p>
                Explore skilled workers and service providers, review
                their listings and request a service.
              </p>
              <strong>Explore professionals <ArrowRight size={15} /></strong>
            </div>
          </Link>

          <Link to="/naijatrade" className="customer-discovery-card">
            <div className="customer-discovery-visual trade-visual">
              <ShoppingBag size={34} />
              <span>02</span>
            </div>
            <div className="customer-discovery-copy">
              <span>NAIJATRADE</span>
              <h3>Discover products and stores</h3>
              <p>
                Browse marketplace products, explore sellers and
                start a conversation before purchasing.
              </p>
              <strong>Explore marketplace <ArrowRight size={15} /></strong>
            </div>
          </Link>
        </div>
      </section>

      {/* Personal information */}
      <section className="customer-section">
        <div className="customer-section-heading">
          <div>
            <span className="customer-eyebrow">YOUR ACCOUNT</span>
            <h2>Personal account</h2>
            <p>Keep your profile and preferences up to date.</p>
          </div>
        </div>

        <div className="customer-account-grid">
          <Link to="/profile" className="customer-account-card">
            <span><UserRound size={21} /></span>
            <div>
              <strong>My profile</strong>
              <small>Update your personal information and photo.</small>
            </div>
            <ChevronRight size={18} />
          </Link>

          <Link to="/notifications" className="customer-account-card">
            <span><Bell size={21} /></span>
            <div>
              <strong>Notifications</strong>
              <small>See updates about your AFRINET activity.</small>
            </div>
            <ChevronRight size={18} />
          </Link>

          <Link to="/inbox" className="customer-account-card">
            <span><MessageCircle size={21} /></span>
            <div>
              <strong>Messages</strong>
              <small>Access your conversations.</small>
            </div>
            <ChevronRight size={18} />
          </Link>

          <button
            type="button"
            className="customer-account-card"
            onClick={() => setShowPreferences((value) => !value)}
          >
            <span><Settings2 size={21} /></span>
            <div>
              <strong>Account preferences</strong>
              <small>Manage privacy and notifications.</small>
            </div>
            <ChevronRight
              size={18}
              className={showPreferences ? "customer-chevron-open" : ""}
            />
          </button>
        </div>
      </section>

      {/* Settings */}
      {showPreferences && (
        <section className="customer-preferences">
          <div className="customer-section-heading">
            <div>
              <span className="customer-eyebrow">CUSTOMER SETTINGS</span>
              <h2>Your preferences</h2>
            </div>
          </div>

          {loading ? (
            <p>Loading your preferences...</p>
          ) : (
            <div className="customer-preferences-content">
              <label className="customer-setting-row">
                <span>
                  <Bell size={18} />
                  <span>
                    <strong>Email notifications</strong>
                    <small>Receive important account updates by email.</small>
                  </span>
                </span>
                <input
                  type="checkbox"
                  checked={settings.email_notifications}
                  onChange={(event) =>
                    changeSetting("email_notifications", event.target.checked)
                  }
                />
              </label>

              <label className="customer-setting-row">
                <span>
                  <Bell size={18} />
                  <span>
                    <strong>Push notifications</strong>
                    <small>Receive supported browser notifications.</small>
                  </span>
                </span>
                <input
                  type="checkbox"
                  checked={settings.push_notifications}
                  onChange={(event) =>
                    changeSetting("push_notifications", event.target.checked)
                  }
                />
              </label>

              <label className="customer-setting-row">
                <span>
                  <Heart size={18} />
                  <span>
                    <strong>Promotional updates</strong>
                    <small>Receive optional offers and announcements.</small>
                  </span>
                </span>
                <input
                  type="checkbox"
                  checked={settings.marketing_notifications}
                  onChange={(event) =>
                    changeSetting("marketing_notifications", event.target.checked)
                  }
                />
              </label>

              <label className="customer-setting-row">
                <span>
                  <MessageCircle size={18} />
                  <span>
                    <strong>Allow direct messages</strong>
                    <small>Allow other members to contact you.</small>
                  </span>
                </span>
                <input
                  type="checkbox"
                  checked={settings.allow_direct_messages}
                  onChange={(event) =>
                    changeSetting("allow_direct_messages", event.target.checked)
                  }
                />
              </label>

              <label className="customer-visibility-setting">
                <span>
                  <ShieldCheck size={18} />
                  Profile visibility
                </span>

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
                  <option value="members">AFRINET members only</option>
                  <option value="private">Private</option>
                </select>
              </label>

              {message && (
                <p className="customer-settings-message" role="status">
                  {message}
                </p>
              )}

              <button
                type="button"
                className="customer-save-button"
                onClick={saveSettings}
                disabled={saving}
              >
                {saving ? "Saving preferences..." : "Save preferences"}
                <ArrowRight size={16} />
              </button>
            </div>
          )}
        </section>
      )}

      {/* Account details */}
      <section className="customer-profile-strip">
        <div className="customer-profile-avatar">
          {profile?.avatar_url ? (
            <img src={profile.avatar_url} alt="" />
          ) : (
            (profile?.full_name || "A").trim().slice(0, 1).toUpperCase()
          )}
        </div>

        <div className="customer-profile-info">
          <span className="customer-eyebrow">CUSTOMER ACCOUNT</span>
          <strong>{profile?.full_name || "AFRINET member"}</strong>
          <small>
            @{profile?.username || "member"}
            {profile?.location ? ` · ${profile.location}` : ""}
          </small>
        </div>

        <Link to="/profile" className="customer-edit-profile">
          Edit profile <ArrowUpRight size={15} />
        </Link>
      </section>

      {details && (
        <div className="customer-saved-status">
          <CheckCircle2 size={15} />
          Your customer account information is connected.
        </div>
      )}

      {message && !showPreferences && (
        <p className="customer-settings-message" role="status">
          {message}
        </p>
      )}
    </main>
  );
}
 
