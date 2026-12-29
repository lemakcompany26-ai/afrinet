
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  BadgeCheck,
  BriefcaseBusiness,
  Check,
  ChevronRight,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Package,
  RefreshCw,
  Search,
  ShieldCheck,
  Store,
  Users,
  X,
  Eye,
  Image as ImageIcon,
} from "lucide-react";
import { requireSupabase } from "../lib/supabase";

type Row = Record<string, any>;
type Section =
  | "overview"
  | "fix"
  | "stores"
  | "products"
  | "all"
  | "users"
  | "verifications"
  | "orders";

type Props = {
  email: string;
  onSignOut: () => void;
};

const navigation: {
  id: Section;
  label: string;
  icon: typeof LayoutDashboard;
}[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "fix", label: "NaijaFix reviews", icon: BriefcaseBusiness },
  { id: "stores", label: "NaijaTrade stores", icon: Store },
  { id: "products", label: "NaijaTrade products", icon: Package },
  { id: "all", label: "All listings", icon: ClipboardList },
  { id: "users", label: "Users", icon: Users },
  { id: "verifications", label: "User verifications", icon: BadgeCheck },
  { id: "orders", label: "Trade orders", icon: Activity },
];

const tables: Partial<Record<Section, string>> = {
  fix: "fix_services",
  stores: "trade_stores",
  products: "trade_products",
  users: "profiles",
  verifications: "user_verifications",
  orders: "trade_orders",
};

const readableDate = (value: unknown) => {
  if (!value) return "—";
  const date = new Date(String(value));
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleString("en-NG");
};

const naira = (value: unknown) => {
  const amount = Number(value);
  return Number.isFinite(amount)
    ? `₦${amount.toLocaleString("en-NG")}`
    : "—";
};

const text = (value: unknown) =>
  value === null || value === undefined || value === ""
    ? "—"
    : String(value);

function ListingImages({ row }: { row: Row }) {
  const urls = [
    row.image_url,
    ...(Array.isArray(row.image_urls) ? row.image_urls : []),
    ...(Array.isArray(row.work_sample_urls) ? row.work_sample_urls : []),
  ].filter((url): url is string => typeof url === "string" && url.startsWith("http"));

  const unique = [...new Set(urls)].slice(0, 5);

  if (!unique.length) {
    return (
      <div className="afr-admin-no-image">
        <ImageIcon size={22} />
        <span>No listing photos</span>
      </div>
    );
  }

  return (
    <div className="afr-admin-images">
      {unique.map((url) => (
        <a
          href={url}
          target="_blank"
          rel="noreferrer"
          key={url}
          title="Open listing image"
        >
          <img src={url} alt="Listing submission" loading="lazy" />
        </a>
      ))}
    </div>
  );
}

export default function AdminDashboard({ email, onSignOut }: Props) {
  const [section, setSection] = useState<Section>("overview");
  const [rows, setRows] = useState<Row[]>([]);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const loadCounts = useCallback(async () => {
    const db = requireSupabase();
    const names = [
      "profiles",
      "fix_services",
      "trade_stores",
      "trade_products",
      "user_verifications",
      "trade_orders",
    ];

    const results = await Promise.all(
      names.map(async (name) => {
        const { count, error } = await db
          .from(name)
          .select("*", { count: "exact", head: true });

        if (error) throw error;
        return [name, count ?? 0] as const;
      })
    );

    const pendingTables = [
      ["fix_services", "fix_services"],
      ["trade_stores", "trade_stores"],
      ["trade_products", "trade_products"],
    ] as const;

    const pending = await Promise.all(
      pendingTables.map(async ([key, table]) => {
        const { count, error } = await db
          .from(table)
          .select("*", { count: "exact", head: true })
          .eq("verification_status", "pending");

        if (error) throw error;
        return [`pending_${key}`, count ?? 0] as const;
      })
    );

    setCounts(Object.fromEntries([...results, ...pending]));
  }, []);

  const loadRows = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const db = requireSupabase();

      if (section === "overview") {
        setRows([]);
        await loadCounts();
        return;
      }

      if (section === "all") {
        const [fix, stores, products] = await Promise.all([
          db.from("fix_services").select("*").order("created_at", { ascending: false }).limit(100),
          db.from("trade_stores").select("*").order("created_at", { ascending: false }).limit(100),
          db.from("trade_products").select("*").order("created_at", { ascending: false }).limit(100),
        ]);

        if (fix.error) throw fix.error;
        if (stores.error) throw stores.error;
        if (products.error) throw products.error;

        setRows([
          ...(fix.data ?? []).map((r: Row) => ({ ...r, _kind: "NaijaFix service" })),
          ...(stores.data ?? []).map((r: Row) => ({ ...r, _kind: "NaijaTrade store" })),
          ...(products.data ?? []).map((r: Row) => ({ ...r, _kind: "NaijaTrade product" })),
        ].sort((a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        ));
        return;
      }

      const table = tables[section];
      if (!table) {
        setRows([]);
        return;
      }

      const { data, error } = await db
        .from(table)
        .select("*")
        .order("created_at", { ascending: false })
        .limit(200);

      if (error) throw error;
      setRows(data ?? []);
    } catch (err) {
      setRows([]);
      setError(err instanceof Error ? err.message : "Could not load admin records.");
    } finally {
      setLoading(false);
    }
  }, [section, loadCounts]);

  useEffect(() => {
    void loadRows();
  }, [loadRows, refreshKey]);

  const filteredRows = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return rows;

    return rows.filter((row) =>
      Object.values(row).some((value) =>
        String(value ?? "").toLowerCase().includes(term)
      )
    );
  }, [rows, search]);

  async function moderateListing(
    table: "fix_services" | "trade_stores" | "trade_products",
    row: Row,
    decision: "approved" | "rejected"
  ) {
    const isStore = table === "trade_stores";
    const isFix = table === "fix_services";

    let reviewNote = "";

    if (decision === "rejected") {
      const reason = window.prompt("Enter the reason for rejecting this listing:");
      if (reason === null) return;
      reviewNote = reason.trim() || "Listing did not meet AFRINET review requirements.";
    } else {
      const note = window.prompt("Optional admin approval note:", "");
      if (note === null) return;
      reviewNote = note.trim();
    }

    setBusyId(String(row.id));
    setError("");
    setNotice("");

    try {
      const db = requireSupabase();
      const now = new Date().toISOString();

      // Products can only be published after their store is approved and active.
      if (table === "trade_products" && decision === "approved") {
        const { data: store, error: storeError } = await db
          .from("trade_stores")
          .select("id,store_name,is_active,verification_status")
          .eq("id", row.store_id)
          .single();

        if (storeError) throw storeError;

        if (!store || store.is_active !== true || store.verification_status !== "approved") {
          throw new Error("Approve and activate this seller's store before approving its products.");
        }

        const { data: sellerVerification, error: sellerError } = await db
          .from("user_verifications")
          .select("id")
          .eq("user_id", row.seller_id)
          .eq("status", "approved")
          .in("verification_type", ["seller", "business"])
          .limit(1);

        if (sellerError) throw sellerError;

        if (!sellerVerification?.length) {
          throw new Error("The seller must first have an approved seller/business verification.");
        }
      }

      const update: Row = {
        is_active: decision === "approved",
        verification_status: decision,
        verified_at: decision === "approved" ? now : null,
        updated_at: now,
      };

      // Only these two listing tables have published_at.
      if (!isStore) {
        update.published_at = decision === "approved" ? now : null;
      }

      const { data, error } = await db
        .from(table)
        .update(update)
        .eq("id", row.id)
        .select("id,verification_status,is_active")
        .single();

      if (error) throw error;
      if (!data) throw new Error("No listing was updated. Check admin permissions.");

      const label = isFix
        ? "NaijaFix service"
        : isStore
          ? "NaijaTrade store"
          : "NaijaTrade product";

      setNotice(
        decision === "approved"
          ? `${label} approved and published. It is now eligible to appear in its marketplace.`
          : `${label} rejected and kept hidden from the public marketplace.`
      );

      await loadRows();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not review this listing.");
    } finally {
      setBusyId("");
    }
  }

  const title =
    navigation.find((item) => item.id === section)?.label ?? "Overview";

  function renderListingCard(row: Row, kind: Section) {
    const table =
      kind === "fix"
        ? "fix_services"
        : kind === "stores"
          ? "trade_stores"
          : "trade_products";

    const name =
      row.title ??
      row.store_name ??
      "Untitled listing";

    const owner =
      row.provider_id ??
      row.owner_id ??
      row.seller_id;

    const status = text(row.verification_status).toLowerCase();
    const pending = status === "pending";
    const active = row.is_active === true;

    return (
      <article className="record-card afr-admin-listing" key={`${table}-${row.id}`}>
        <div className="record-main">
          <div>
            <span className="eyebrow">{row._kind ?? title}</span>
            <strong>{text(name)}</strong>
            <p className="muted">
              {text(row.category)} {row.location ? `· ${row.location}` : ""}
            </p>
            <small>Owner ID: {text(owner)}</small>
            <small>Submitted: {readableDate(row.created_at)}</small>
            {row.price !== undefined && (
              <p className="afr-admin-price">
                Price: {naira(row.minimum_price ?? row.price)}
                {row.maximum_price ? ` – ${naira(row.maximum_price)}` : ""}
              </p>
            )}
            {row.stock_quantity !== undefined && (
              <p className="muted">Stock: {text(row.stock_quantity)}</p>
            )}
            {row.description && (
              <p className="muted afr-admin-description">{text(row.description)}</p>
            )}
          </div>

          <span className={`status ${status === "approved" && active ? "good" : status === "rejected" ? "bad" : "pending"}`}>
            {status === "approved" && active ? "Published" : status}
          </span>
        </div>

        <ListingImages row={row} />

        {pending || status === "rejected" || (status === "approved" && !active) ? (
          <div className="actions">
            <button
              className="small-button approve"
              disabled={busyId === String(row.id)}
              onClick={() => void moderateListing(table, row, "approved")}
            >
              <Check size={14} />
              {busyId === String(row.id) ? "Please wait..." : "Approve & publish"}
            </button>

            <button
              className="small-button danger"
              disabled={busyId === String(row.id)}
              onClick={() => void moderateListing(table, row, "rejected")}
            >
              <X size={14} />
              Reject
            </button>
          </div>
        ) : (
          <div className="actions">
            <button
              className="small-button danger"
              disabled={busyId === String(row.id)}
              onClick={() => void moderateListing(table, row, "rejected")}
            >
              Unpublish listing
            </button>
          </div>
        )}
      </article>
    );
  }

  function renderListings() {
    const kind: Section =
      section === "all"
        ? "all"
        : section;

    return (
      <div className="record-list">
        {filteredRows.map((row) => {
          const resolvedKind: Section =
            kind === "all"
              ? row._kind === "NaijaFix service"
                ? "fix"
                : row._kind === "NaijaTrade store"
                  ? "stores"
                  : "products"
              : kind;

          return renderListingCard(row, resolvedKind);
        })}
      </div>
    );
  }

  function renderGenericRows() {
    if (!filteredRows.length) {
      return <div className="empty-state">No records found.</div>;
    }

    const keys =
      section === "users"
        ? ["id", "display_name", "username", "account_role", "location", "created_at"]
        : section === "orders"
          ? ["id", "buyer_id", "total_amount", "status", "payment_status", "created_at"]
          : ["id", "user_id", "verification_type", "document_type", "status", "created_at"];

    return (
      <div className="table-wrap">
        <table>
          <thead>
            <tr>{keys.map((key) => <th key={key}>{key.replaceAll("_", " ")}</th>)}</tr>
          </thead>
          <tbody>
            {filteredRows.map((row, index) => (
              <tr key={row.id ?? index}>
                {keys.map((key) => (
                  <td key={key}>
                    {key === "created_at"
                      ? readableDate(row[key])
                      : key === "total_amount"
                        ? naira(row[key])
                        : text(row[key])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div className="admin-layout">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <span className="brand-mark">A</span>
          <div>
            <strong>AFRINET</strong>
            <small>ADMINISTRATION</small>
          </div>
        </div>

        <nav>
          {navigation.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              className={`nav-item ${section === id ? "selected" : ""}`}
              onClick={() => {
                setSection(id);
                setSearch("");
                setError("");
                setNotice("");
              }}
            >
              <Icon size={17} />
              <span>{label}</span>
              {id === "fix" && counts.pending_fix_services > 0 && (
                <span className="afr-admin-count">{counts.pending_fix_services}</span>
              )}
              {id === "stores" && counts.pending_trade_stores > 0 && (
                <span className="afr-admin-count">{counts.pending_trade_stores}</span>
              )}
              {id === "products" && counts.pending_trade_products > 0 && (
                <span className="afr-admin-count">{counts.pending_trade_products}</span>
              )}
              <ChevronRight size={13} className="nav-chevron" />
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="admin-user">
            <span className="avatar">{email.charAt(0).toUpperCase()}</span>
            <div>
              <strong>Administrator</strong>
              <small>{email}</small>
            </div>
          </div>
          <button className="nav-item signout" onClick={onSignOut}>
            <LogOut size={16} /> Sign out
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="topbar">
          <div>
            <p className="eyebrow">AFRINET / ADMIN CONSOLE</p>
            <h1>{title}</h1>
          </div>
          <div className="topbar-right">
            <span className="secure-label"><ShieldCheck size={15} /> Protected admin session</span>
            <button className="icon-button" title="Refresh" onClick={() => setRefreshKey((v) => v + 1)}>
              <RefreshCw size={17} />
            </button>
          </div>
        </header>

        {error && (
          <div className="alert error-alert">
            <AlertTriangle size={16} /> {error}
            <button onClick={() => setError("")}><X size={14} /></button>
          </div>
        )}

        {notice && (
          <div className="alert success-alert">
            <Check size={16} /> {notice}
            <button onClick={() => setNotice("")}><X size={14} /></button>
          </div>
        )}

        {section === "overview" ? (
          <>
            <div className="welcome-row">
              <div>
                <p className="eyebrow">PLATFORM CONTROL CENTRE</p>
                <h2>Welcome to AFRINET Admin</h2>
                <p className="muted">Review listings before they become visible to customers.</p>
              </div>
              <button className="secondary-button" onClick={() => setRefreshKey((v) => v + 1)}>
                <RefreshCw size={15} /> Refresh
              </button>
            </div>

            <div className="stats-grid">
              {[
                ["Registered users", counts.profiles, Users],
                ["NaijaFix services", counts.fix_services, BriefcaseBusiness],
                ["Pending Fix reviews", counts.pending_fix_services, BadgeCheck],
                ["Trade stores", counts.trade_stores, Store],
                ["Pending store reviews", counts.pending_trade_stores, Store],
                ["Trade products", counts.trade_products, Package],
                ["Pending product reviews", counts.pending_trade_products, ClipboardList],
                ["Trade orders", counts.trade_orders, Activity],
              ].map(([label, value, Icon]: any) => (
                <button
                  className="stat-card"
                  key={label}
                  onClick={() => {
                    const target =
                      label === "Pending Fix reviews" || label === "NaijaFix services"
                        ? "fix"
                        : label === "Trade stores" || label === "Pending store reviews"
                          ? "stores"
                          : label === "Trade products" || label === "Pending product reviews"
                            ? "products"
                            : label === "Trade orders"
                              ? "orders"
                              : "users";
                    setSection(target);
                  }}
                >
                  <span className="stat-icon"><Icon size={19} /></span>
                  <span className="stat-label">{label}</span>
                  <strong>{Number(value ?? 0).toLocaleString("en-NG")}</strong>
                </button>
              ))}
            </div>

            <section className="panel note-panel">
              <ShieldCheck size={22} />
              <div>
                <strong>Listings are not public until approved</strong>
                <p className="muted">
                  Approving a NaijaFix service publishes it in NaijaFix.
                  Approve a NaijaTrade store before approving its products.
                  Rejected or inactive listings remain hidden.
                </p>
              </div>
            </section>
          </>
        ) : (
          <section className="panel records-panel">
            <div className="records-toolbar">
              <div>
                <h2>{title}</h2>
                <p className="muted">{filteredRows.length} records loaded</p>
              </div>
              <div className="toolbar-actions">
                <div className="search-box">
                  <Search size={15} />
                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search listings..."
                  />
                </div>
                <button className="secondary-button" onClick={() => setRefreshKey((v) => v + 1)}>
                  <RefreshCw size={14} /> Refresh
                </button>
              </div>
            </div>

            {loading ? (
              <div className="empty-state">Loading records...</div>
            ) : ["fix", "stores", "products", "all"].includes(section) ? (
              renderListings()
            ) : (
              renderGenericRows()
            )}
          </section>
        )}

        <footer className="admin-footer">
          AFRINET Administration · Listing approvals are recorded in the database.
        </footer>
      </main>

      <style>{`
        .afr-admin-count {
          display: inline-grid;
          place-items: center;
          min-width: 19px;
          height: 19px;
          margin-left: auto;
          padding: 0 5px;
          border-radius: 20px;
          color: #151b0d;
          background: var(--green);
          font-size: 9px;
          font-weight: 900;
        }
        .afr-admin-listing { display: grid; gap: 12px; }
        .afr-admin-listing .record-main > div { display: grid; gap: 6px; }
        .afr-admin-description { max-width: 680px; }
        .afr-admin-price { color: var(--green); font-weight: 800; font-size: 12px; }
        .afr-admin-images { display: flex; flex-wrap: wrap; gap: 9px; }
        .afr-admin-images a { display: block; width: 88px; height: 78px; overflow: hidden; border: 1px solid var(--border); border-radius: 9px; }
        .afr-admin-images img { width: 100%; height: 100%; object-fit: cover; }
        .afr-admin-no-image { display: flex; align-items: center; gap: 8px; color: var(--muted); font-size: 10px; }
        @media(max-width:560px) {
          .afr-admin-images a { width: 70px; height: 65px; }
        }
      `}</style>
    </div>
  );
}
