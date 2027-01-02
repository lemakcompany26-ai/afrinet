
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity, BadgeCheck, Banknote, Bell, BriefcaseBusiness, Check,
  ChevronRight, ClipboardList, Eye, EyeOff, LayoutDashboard, LogOut,
  Package, RefreshCw, Search, Settings, ShieldCheck, Store, Tags,
  Users, Wallet, X, AlertTriangle, Star, CalendarDays,
} from "lucide-react";
import { requireAdminSupabase as requireSupabase } from "../lib/adminSupabase";
import "./AdminControlCenterPage.css";

type RowData = Record<string, any>;
type Section =
  | "overview" | "users" | "verifications" | "fix_services"
  | "fix_bookings" | "fix_disputes" | "fix_reviews" | "stores"
  | "products" | "trade_orders" | "trade_reviews" | "wallets"
  | "ledger" | "payouts" | "categories" | "settings"
  | "announcements" | "audit";

type Props = { email: string; onSignOut: () => void };

const sections: { id: Section; label: string; group: string; icon: any; table?: string }[] = [
  { id: "overview", label: "Overview", group: "Main", icon: LayoutDashboard },
  { id: "users", label: "Users & accounts", group: "People", icon: Users, table: "profiles" },
  { id: "verifications", label: "Identity verification", group: "People", icon: BadgeCheck, table: "user_verifications" },
  { id: "fix_services", label: "NaijaFix services", group: "NaijaFix", icon: BriefcaseBusiness, table: "fix_services" },
  { id: "fix_bookings", label: "Bookings", group: "NaijaFix", icon: CalendarDays, table: "fix_bookings" },
  { id: "fix_disputes", label: "Disputes", group: "NaijaFix", icon: AlertTriangle, table: "fix_disputes" },
  { id: "fix_reviews", label: "Reviews", group: "NaijaFix", icon: Star, table: "fix_reviews" },
  { id: "stores", label: "Seller stores", group: "NaijaTrade", icon: Store, table: "trade_stores" },
  { id: "products", label: "Products & listings", group: "NaijaTrade", icon: Package, table: "trade_products" },
  { id: "trade_orders", label: "Trade orders", group: "NaijaTrade", icon: ClipboardList, table: "trade_orders" },
  { id: "trade_reviews", label: "Trade reviews", group: "NaijaTrade", icon: Star, table: "trade_reviews" },
  { id: "wallets", label: "Wallet balances", group: "Finance", icon: Wallet, table: "wallet_accounts" },
  { id: "ledger", label: "Wallet transactions", group: "Finance", icon: Activity, table: "wallet_ledger" },
  { id: "payouts", label: "Payout requests", group: "Finance", icon: Banknote, table: "payout_requests" },
  { id: "categories", label: "Categories", group: "Platform", icon: Tags },
  { id: "settings", label: "Platform settings", group: "Platform", icon: Settings, table: "platform_settings" },
  { id: "announcements", label: "Announcements", group: "Platform", icon: Bell, table: "admin_announcements" },
  { id: "audit", label: "Admin activity", group: "Platform", icon: ShieldCheck, table: "admin_audit_logs" },
];

const money = (value: unknown) => {
  const n = Number(value);
  return Number.isFinite(n) ? `₦${n.toLocaleString("en-NG", { maximumFractionDigits: 2 })}` : "—";
};
const dateText = (value: unknown) => {
  if (!value) return "—";
  const d = new Date(String(value));
  return Number.isNaN(d.getTime()) ? String(value) : d.toLocaleString("en-NG");
};
const labelText = (value: unknown) => {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
};
const compactId = (value: unknown) => {
  const s = String(value ?? "");
  return s.length > 18 ? `${s.slice(0, 8)}…${s.slice(-5)}` : s || "—";
};

const tableFor: Partial<Record<Section, string>> = Object.fromEntries(
  sections.filter((s) => s.table).map((s) => [s.id, s.table!])
) as Partial<Record<Section, string>>;

const displayColumns: Partial<Record<Section, string[]>> = {
  users: ["display_name", "username", "email", "account_type", "account_role", "verification_status", "location", "created_at"],
  verifications: ["legal_name", "verification_type", "document_type", "status", "phone", "notes", "created_at"],
  fix_services: ["title", "category", "location", "price", "price_type", "verification_status", "is_active", "created_at"],
  fix_bookings: ["scheduled_date", "scheduled_time", "status", "payment_status", "agreed_price", "duration_hours", "created_at"],
  fix_disputes: ["reason", "details", "status", "resolution", "created_at"],
  fix_reviews: ["rating", "comment", "is_visible", "moderation_note", "created_at"],
  stores: ["store_name", "owner_id", "location", "verification_status", "is_active", "created_at"],
  products: ["title", "category", "price", "stock_quantity", "verification_status", "is_active", "delivery_duration_days", "created_at"],
  trade_orders: ["buyer_id", "total_amount", "status", "payment_status", "delivery_name", "delivery_phone", "delivery_deadline_at", "created_at"],
  trade_reviews: ["rating", "comment", "is_visible", "moderation_note", "created_at"],
  wallets: ["user_id", "currency", "available_kobo", "pending_kobo", "updated_at"],
  ledger: ["user_id", "entry_type", "amount_kobo", "balance_after_kobo", "reference", "description", "created_at"],
  payouts: ["user_id", "amount_kobo", "currency", "account_name", "account_number_last4", "status", "admin_note", "created_at"],
  settings: ["fix_commission_bps", "trade_commission_bps", "minimum_payout_kobo", "fix_marketplace_enabled", "trade_marketplace_enabled", "allow_new_registrations", "maintenance_mode", "maintenance_message"],
  announcements: ["title", "audience", "status", "published_at", "created_at"],
  audit: ["action", "entity_type", "entity_id", "summary", "admin_id", "created_at"],
};

export default function AdminControlCenterPage({ email, onSignOut }: Props) {
  const db = requireSupabase();
  const [section, setSection] = useState<Section>("overview");
  const [rows, setRows] = useState<RowData[]>([]);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [settings, setSettings] = useState<RowData | null>(null);

  const loadOverview = useCallback(async () => {
    const names = [
      "profiles", "user_verifications", "fix_services", "fix_bookings",
      "fix_disputes", "trade_stores", "trade_products", "trade_orders",
      "wallet_accounts", "payout_requests",
    ];
    const results = await Promise.all(names.map(async (name) => {
      const { count, error: e } = await db.from(name).select("*", { count: "exact", head: true });
      if (e) throw e;
      return [name, count ?? 0] as const;
    }));
    setCounts(Object.fromEntries(results));
  }, [db]);

  const loadRows = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      if (section === "overview") {
        setRows([]);
        await loadOverview();
        return;
      }
      if (section === "categories") {
        const [fix, trade] = await Promise.all([
          db.from("fix_service_categories").select("*").order("sort_order"),
          db.from("trade_product_categories").select("*").order("sort_order"),
        ]);
        if (fix.error) throw fix.error;
        if (trade.error) throw trade.error;
        setRows([
          ...(fix.data ?? []).map((r: RowData) => ({ ...r, _kind: "NaijaFix", _table: "fix_service_categories" })),
          ...(trade.data ?? []).map((r: RowData) => ({ ...r, _kind: "NaijaTrade", _table: "trade_product_categories" })),
        ]);
        return;
      }
      const table = tableFor[section];
      if (!table) return setRows([]);
      const { data, error: e } = await db.from(table).select("*").order("created_at", { ascending: false }).limit(150);
      if (e) throw e;
      setRows((data ?? []) as RowData[]);
      if (section === "settings" && data?.[0]) setSettings(data[0] as RowData);
    } catch (e) {
      setRows([]);
      setError(e instanceof Error ? e.message : "Unable to load these records.");
    } finally {
      setLoading(false);
    }
  }, [db, section, loadOverview]);

  useEffect(() => { void loadRows(); }, [loadRows, refresh]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((row) => Object.values(row).some((v) => String(v ?? "").toLowerCase().includes(q)));
  }, [rows, search]);

  async function adminAction(payload: RowData) {
    const { data, error: e } = await db.functions.invoke("afrinet-admin-control", { body: payload });
    if (e) throw e;
    if (data?.error) throw new Error(data.error);
    return data;
  }

  async function runRowAction(row: RowData, action: string) {
    setBusy(String(row.id));
    setError("");
    setNotice("");
    try {
      if (action === "approve_listing" || action === "reject_listing") {
        const note = window.prompt(action === "reject_listing" ? "Reason for rejection:" : "Optional approval note:", "");
        if (note === null) return;
        const table = section === "fix_services" ? "fix_services" : section === "stores" ? "trade_stores" : "trade_products";
        await adminAction({ action: "moderate_listing", table, id: row.id, decision: action === "approve_listing" ? "approved" : "rejected", note });
      } else if (action === "approve_verification" || action === "reject_verification" || action === "request_changes") {
        const notes = window.prompt("Add a review note:", "");
        if (notes === null) return;
        await adminAction({ action: "moderate_verification", id: row.id, status: action === "approve_verification" ? "approved" : action === "reject_verification" ? "rejected" : "needs_changes", notes });
      } else if (action === "hide_review" || action === "show_review") {
        const note = window.prompt("Moderation note (optional):", "");
        if (note === null) return;
        await adminAction({ action: "moderate_review", table: section, id: row.id, is_visible: action === "show_review", note });
      } else if (action === "resolve_dispute") {
        const resolution = window.prompt("Enter the resolution summary:");
        if (!resolution?.trim()) return;
        await adminAction({ action: "update_dispute", id: row.id, status: "resolved", resolution });
      } else if (action === "investigate_dispute") {
        await adminAction({ action: "update_dispute", id: row.id, status: "investigating", resolution: row.resolution ?? "" });
      }
      setNotice("Admin action completed.");
      setRefresh((v) => v + 1);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Admin action failed.");
    } finally {
      setBusy("");
    }
  }

  async function saveSettings() {
    if (!settings) return;
    setBusy("settings");
    setError("");
    setNotice("");
    try {
      const payload = {
        fix_commission_bps: Number(settings.fix_commission_bps),
        trade_commission_bps: Number(settings.trade_commission_bps),
        minimum_payout_kobo: Number(settings.minimum_payout_kobo),
        fix_marketplace_enabled: Boolean(settings.fix_marketplace_enabled),
        trade_marketplace_enabled: Boolean(settings.trade_marketplace_enabled),
        allow_new_registrations: Boolean(settings.allow_new_registrations),
        maintenance_mode: Boolean(settings.maintenance_mode),
        maintenance_message: String(settings.maintenance_message ?? ""),
        fix_minimum_booking_amount_kobo: Number(settings.fix_minimum_booking_amount_kobo ?? 0),
        trade_minimum_order_amount_kobo: Number(settings.trade_minimum_order_amount_kobo ?? 0),
      };
      await adminAction({ action: "update_settings", settings: payload });
      setNotice("Platform settings saved.");
      setRefresh((v) => v + 1);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save settings.");
    } finally {
      setBusy("");
    }
  }

  async function createCategory() {
    const name = window.prompt("New category name:");
    if (!name?.trim()) return;
    const kind = window.confirm("Create this under NaijaTrade? Choose Cancel for NaijaFix.") ? "trade_product_categories" : "fix_service_categories";
    setBusy("category");
    try {
      await adminAction({ action: "save_category", table: kind, name: name.trim(), description: "", is_active: true, sort_order: 100 });
      setNotice("Category created.");
      setRefresh((v) => v + 1);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Category creation failed.");
    } finally {
      setBusy("");
    }
  }

  async function createAnnouncement() {
    const title = window.prompt("Announcement title:");
    if (!title?.trim()) return;
    const body = window.prompt("Announcement message:");
    if (!body?.trim()) return;
    const audience = window.prompt("Audience: all, customer, professional, seller", "all") ?? "all";
    const status = window.confirm("Publish this announcement now? Choose Cancel to save as draft.") ? "published" : "draft";
    setBusy("announcement");
    try {
      await adminAction({ action: "save_announcement", title, body, audience, status });
      setNotice(status === "published" ? "Announcement published." : "Announcement saved as draft.");
      setRefresh((v) => v + 1);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Announcement could not be saved.");
    } finally {
      setBusy("");
    }
  }

  function renderCell(key: string, value: unknown) {
    if (key.endsWith("_kobo")) return money(Number(value) / 100);
    if (key === "price" || key === "agreed_price" || key === "total_amount") return money(value);
    if (key.endsWith("_at") || key === "created_at" || key === "updated_at") return dateText(value);
    if (key === "id" || key.endsWith("_id")) return compactId(value);
    if (typeof value === "boolean") return <span className={`afr-admin-status ${value ? "good" : "muted"}`}>{value ? "Enabled" : "Disabled"}</span>;
    if (key === "status" || key === "verification_status" || key === "payment_status") return <span className={`afr-admin-status ${String(value).toLowerCase()}`}>{labelText(value)}</span>;
    return labelText(value);
  }

  const active = sections.find((s) => s.id === section)!;
  const columns = displayColumns[section] ?? (section === "categories" ? ["_kind", "name", "description", "is_active", "sort_order"] : []);

  return (
    <div className="afr-admin">
      <aside className="afr-admin-sidebar">
        <div className="afr-admin-brand"><span className="afr-admin-mark">A</span><div><strong>AFRINET</strong><small>ADMIN CONTROL</small></div></div>
        <div className="afr-admin-nav">
          {["Main", "People", "NaijaFix", "NaijaTrade", "Finance", "Platform"].map((group) => (
            <div className="afr-admin-nav-group" key={group}>
              <span className="afr-admin-nav-label">{group}</span>
              {sections.filter((s) => s.group === group).map((item) => {
                const Icon = item.icon;
                return <button key={item.id} className={section === item.id ? "active" : ""} onClick={() => { setSection(item.id); setSearch(""); }}>
                  <Icon size={17} /><span>{item.label}</span>{section === item.id && <ChevronRight size={15} />}
                </button>;
              })}
            </div>
          ))}
        </div>
        <div className="afr-admin-sidebar-bottom"><span className="afr-admin-online" /> Secure admin session<button onClick={onSignOut}><LogOut size={16} /> Sign out</button></div>
      </aside>

      <main className="afr-admin-main">
        <header className="afr-admin-topbar">
          <div><span className="afr-admin-kicker">AFRINET MANAGEMENT</span><h1>{active.label}</h1></div>
          <div className="afr-admin-user"><span className="afr-admin-avatar">{email.slice(0, 1).toUpperCase()}</span><span>{email}</span><button title="Refresh" onClick={() => setRefresh((v) => v + 1)}><RefreshCw size={17} /></button></div>
        </header>

        {error && <div className="afr-admin-alert error"><AlertTriangle size={17} />{error}<button onClick={() => setError("")}><X size={15} /></button></div>}
        {notice && <div className="afr-admin-alert success"><Check size={17} />{notice}<button onClick={() => setNotice("")}><X size={15} /></button></div>}

        {section === "overview" ? (
          <>
            <div className="afr-admin-welcome"><div><span>CONTROL CENTRE</span><h2>Platform overview</h2><p>Monitor marketplace activity, users and finance records.</p></div><ShieldCheck size={42} /></div>
            <div className="afr-admin-stat-grid">
              {[
                ["Total users", "profiles", Users], ["Verification queue", "user_verifications", BadgeCheck],
                ["NaijaFix services", "fix_services", BriefcaseBusiness], ["NaijaFix bookings", "fix_bookings", CalendarDays],
                ["Seller stores", "trade_stores", Store], ["Product listings", "trade_products", Package],
                ["Trade orders", "trade_orders", ClipboardList], ["Payout requests", "payout_requests", Banknote],
              ].map(([label, key, Icon]: any) => <button className="afr-admin-stat" key={key} onClick={() => setSection(({ user_verifications: "verifications", fix_services: "fix_services", fix_bookings: "fix_bookings", trade_stores: "stores", trade_products: "products", trade_orders: "trade_orders", payout_requests: "payouts", profiles: "users" } as any)[key])}>
                <span className="afr-admin-stat-icon"><Icon size={19} /></span><span>{label}</span><strong>{counts[key] ?? "—"}</strong><small>Open records <ChevronRight size={13} /></small>
              </button>)}
            </div>
            <div className="afr-admin-note"><ShieldCheck size={19} /><div><strong>Protected administration</strong><p>Privileged moderation and settings changes are sent through the authenticated AFRINET admin Edge Function. Wallet balances and payout records are shown for oversight; this screen does not fabricate or manually release payments.</p></div></div>
          </>
        ) : section === "settings" ? (
          <section className="afr-admin-panel">
            <div className="afr-admin-panel-heading"><div><h2>Platform controls</h2><p>Commission rates are stored in basis points. 100 bps = 1%.</p></div><button className="afr-admin-primary" disabled={!settings || busy === "settings"} onClick={() => void saveSettings()}>{busy === "settings" ? "Saving…" : "Save settings"}</button></div>
            {loading ? <div className="afr-admin-loading">Loading settings…</div> : !settings ? <p>No settings record was returned.</p> : <div className="afr-admin-settings-grid">
              {[
                ["NaijaFix commission (bps)", "fix_commission_bps", "number"],
                ["NaijaTrade commission (bps)", "trade_commission_bps", "number"],
                ["Minimum payout (kobo)", "minimum_payout_kobo", "number"],
              ].map(([label, key]) => <label key={key}>{label}<input type="number" value={settings[key] ?? 0} onChange={(e) => setSettings({ ...settings, [key]: Number(e.target.value) })} /></label>)}
              {[
                ["NaijaFix marketplace enabled", "fix_marketplace_enabled"],
                ["NaijaTrade marketplace enabled", "trade_marketplace_enabled"],
                ["Allow new registrations", "allow_new_registrations"],
                ["Maintenance mode", "maintenance_mode"],
              ].map(([label, key]) => <label className="afr-admin-toggle" key={key}><span>{label}</span><input type="checkbox" checked={Boolean(settings[key])} onChange={(e) => setSettings({ ...settings, [key]: e.target.checked })} /></label>)}
              <label className="wide">Maintenance message<textarea value={settings.maintenance_message ?? ""} onChange={(e) => setSettings({ ...settings, maintenance_message: e.target.value })} /></label>
            </div>}
          </section>
        ) : (
          <section className="afr-admin-panel">
            <div className="afr-admin-panel-heading"><div><h2>{active.label}</h2><p>{filtered.length} records shown · latest 150 where available</p></div><div className="afr-admin-tools">
              <div className="afr-admin-search"><Search size={16} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search records…" /></div>
              {section === "categories" && <button className="afr-admin-primary" onClick={() => void createCategory()}>Add category</button>}
              {section === "announcements" && <button className="afr-admin-primary" onClick={() => void createAnnouncement()}>New announcement</button>}
            </div></div>
            {loading ? <div className="afr-admin-loading"><RefreshCw className="spin" size={18} />Loading records…</div> : filtered.length === 0 ? <div className="afr-admin-empty"><ClipboardList size={30} /><strong>No records found</strong><span>There are no records to display for this section.</span></div> : (
              <div className="afr-admin-table-wrap"><table className="afr-admin-table"><thead><tr>{columns.map((c) => <th key={c}>{c === "_kind" ? "Marketplace" : c.replaceAll("_", " ")}</th>)}{["fix_services", "stores", "products", "verifications", "fix_reviews", "trade_reviews", "fix_disputes"].includes(section) && <th>Admin actions</th>}</tr></thead>
                <tbody>{filtered.map((row, index) => <tr key={row.id ?? `${section}-${index}`}>{columns.map((c) => <td key={c}>{renderCell(c, c === "_kind" ? row._kind : row[c])}</td>)}
                  {["fix_services", "stores", "products", "verifications", "fix_reviews", "trade_reviews", "fix_disputes"].includes(section) && <td><div className="afr-admin-row-actions">
                    {["fix_services", "stores", "products"].includes(section) && <><button disabled={busy === String(row.id)} onClick={() => void runRowAction(row, "approve_listing")}><Check size={14} />Approve</button><button className="danger" disabled={busy === String(row.id)} onClick={() => void runRowAction(row, "reject_listing")}><X size={14} />Reject</button></>}
                    {section === "verifications" && <><button disabled={busy === String(row.id)} onClick={() => void runRowAction(row, "approve_verification")}><Check size={14} />Approve</button><button className="danger" disabled={busy === String(row.id)} onClick={() => void runRowAction(row, "reject_verification")}><X size={14} />Reject</button><button disabled={busy === String(row.id)} onClick={() => void runRowAction(row, "request_changes")}>Request changes</button></>}
                    {["fix_reviews", "trade_reviews"].includes(section) && <button onClick={() => void runRowAction(row, row.is_visible ? "hide_review" : "show_review")}>{row.is_visible ? <><EyeOff size={14} />Hide</> : <><Eye size={14} />Show</>}</button>}
                    {section === "fix_disputes" && <><button onClick={() => void runRowAction(row, "investigate_dispute")}>Investigate</button><button onClick={() => void runRowAction(row, "resolve_dispute")}>Resolve</button></>}
                  </div></td>}
                </tr>)}</tbody></table></div>
            )}
            {["wallets", "ledger", "payouts"].includes(section) && <div className="afr-admin-note"><AlertTriangle size={18} /><div><strong>Financial safety</strong><p>This section is currently an oversight view. No direct balance edits, manual wallet credits, payout approvals or transfers are performed from this page.</p></div></div>}
          </section>
        )}
        <footer className="afr-admin-footer">AFRINET Admin · Secure management workspace</footer>
      </main>
    </div>
  );
}
