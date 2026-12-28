import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Activity,
  AlertTriangle,
  BadgeCheck,
  Ban,
  BriefcaseBusiness,
  Check,
  ChevronRight,
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Package,
  RefreshCw,
  Search,
  ShieldCheck,
  Store,
  Users,
  X,
} from "lucide-react";

import { requireSupabase } from "../lib/supabase";

type Row = Record<string, unknown>;

type Section =
  | "overview"
  | "users"
  | "verifications"
  | "disputes"
  | "services"
  | "stores"
  | "products"
  | "orders"
  | "payments"
  | "audit";

type Props = {
  email: string;
  onSignOut: () => void;
};

const sections: {
  id: Section;
  label: string;
  icon: typeof LayoutDashboard;
}[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "users", label: "Users", icon: Users },
  { id: "verifications", label: "Verifications", icon: BadgeCheck },
  { id: "disputes", label: "Disputes", icon: AlertTriangle },
  { id: "services", label: "NaijaFix services", icon: BriefcaseBusiness },
  { id: "stores", label: "Trade stores", icon: Store },
  { id: "products", label: "Trade products", icon: Package },
  { id: "orders", label: "Trade orders", icon: ClipboardList },
  { id: "payments", label: "Payments", icon: CreditCard },
  { id: "audit", label: "Audit trail", icon: Activity },
];

const tableFor: Partial<Record<Section, string>> = {
  users: "profiles",
  verifications: "user_verifications",
  disputes: "fix_disputes",
  services: "fix_services",
  stores: "trade_stores",
  products: "trade_products",
  orders: "trade_orders",
  payments: "payment_transactions",
  audit: "admin_audit_logs",
};

function str(value: unknown): string {
  if (value === null || value === undefined || value === "") {
    return "—";
  }

  return String(value);
}

function date(value: unknown): string {
  if (!value) return "—";

  const parsed = new Date(String(value));

  if (Number.isNaN(parsed.getTime())) {
    return "—";
  }

  return parsed.toLocaleString("en-NG");
}

function money(value: unknown): string {
  const amount = Number(value);

  if (!Number.isFinite(amount)) {
    return "—";
  }

  return `₦${amount.toLocaleString("en-NG", {
    maximumFractionDigits: 2,
  })}`;
}

function statusClass(value: unknown): string {
  const status = String(value ?? "").toLowerCase();

  if (
    [
      "approved",
      "verified",
      "successful",
      "delivered",
      "resolved",
      "active",
      "paid",
    ].includes(status)
  ) {
    return "status good";
  }

  if (
    [
      "rejected",
      "failed",
      "cancelled",
      "closed",
      "suspended",
      "inactive",
    ].includes(status)
  ) {
    return "status bad";
  }

  return "status pending";
}

export default function AdminDashboard({
  email,
  onSignOut,
}: Props) {
  const [section, setSection] = useState<Section>("overview");
  const [rows, setRows] = useState<Row[]>([]);
  const [overview, setOverview] = useState<Record<string, number>>({});
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const loadOverview = useCallback(async () => {
    const db = requireSupabase();

    const names = [
      "profiles",
      "user_verifications",
      "fix_disputes",
      "fix_services",
      "trade_stores",
      "trade_products",
      "trade_orders",
      "payment_transactions",
    ];

    const counts = await Promise.all(
      names.map(async (name) => {
        const { count, error: countError } = await db
          .from(name)
          .select("*", {
            count: "exact",
            head: true,
          });

        if (countError) throw countError;

        return [name, count ?? 0] as const;
      })
    );

    setOverview(Object.fromEntries(counts));
  }, []);

  const loadSection = useCallback(async () => {
    if (section === "overview") {
      setRows([]);
      return;
    }

    const table = tableFor[section];

    if (!table) return;

    setLoading(true);
    setError("");

    try {
      const db = requireSupabase();

      const { data, error: queryError } = await db
        .from(table)
        .select("*")
        .order("created_at", { ascending: false })
        .limit(150);

      if (queryError) throw queryError;

      setRows((data ?? []) as Row[]);
    } catch (err) {
      setRows([]);

      setError(
        err instanceof Error
          ? err.message
          : `Unable to load ${section}.`
      );
    } finally {
      setLoading(false);
    }
  }, [section]);

  useEffect(() => {
    let active = true;

    loadOverview().catch((err: unknown) => {
      if (!active) return;

      setError(
        err instanceof Error
          ? err.message
          : "Could not load overview."
      );
    });

    return () => {
      active = false;
    };
  }, [loadOverview, refreshKey]);

  useEffect(() => {
    void loadSection();
  }, [loadSection, refreshKey]);

  const filteredRows = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) return rows;

    return rows.filter((row) =>
      Object.values(row).some((value) =>
        String(value ?? "").toLowerCase().includes(term)
      )
    );
  }, [rows, search]);

  async function updateRow(
    table: string,
    id: unknown,
    values: Row,
    success: string
  ) {
    if (!id) return;

    setError("");
    setMessage("");

    try {
      const db = requireSupabase();

      const { error: updateError } = await db
        .from(table)
        .update(values)
        .eq("id", id);

      if (updateError) throw updateError;

      setMessage(success);
      setRefreshKey((value) => value + 1);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Update failed."
      );
    }
  }

  async function reviewVerification(
    row: Row,
    status: "approved" | "rejected"
  ) {
    const notes = window.prompt(
      status === "approved"
        ? "Optional approval note:"
        : "Reason for rejection:"
    );

    if (status === "rejected" && notes === null) {
      return;
    }

    try {
      const db = requireSupabase();
      const { data: authData, error: authError } =
        await db.auth.getUser();

      if (authError) throw authError;

      await updateRow(
        "user_verifications",
        row.id,
        {
          status,
          notes: notes ?? "",
          reviewer_id: authData.user?.id,
          reviewed_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
        `Verification ${status}.`
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to review verification."
      );
    }
  }

  async function moderateListing(
    table:
      | "fix_services"
      | "trade_stores"
      | "trade_products",
    row: Row
  ) {
    const next = row.is_active !== true;

    await updateRow(
      table,
      row.id,
      {
        is_active: next,
        updated_at: new Date().toISOString(),
      },
      next ? "Listing activated." : "Listing deactivated."
    );
  }

  async function updateDispute(row: Row) {
    const nextStatus = window.prompt(
      "Enter dispute status: open, investigating, resolved, or closed",
      str(row.status)
    );

    if (!nextStatus) return;

    const allowed = [
      "open",
      "investigating",
      "resolved",
      "closed",
    ];

    if (!allowed.includes(nextStatus.toLowerCase())) {
      setError("Invalid dispute status.");
      return;
    }

    const resolution = window.prompt(
      "Resolution / administrator note:",
      str(row.resolution)
    );

    if (resolution === null) return;

    try {
      const db = requireSupabase();
      const { data: authData, error: authError } =
        await db.auth.getUser();

      if (authError) throw authError;

      await updateRow(
        "fix_disputes",
        row.id,
        {
          status: nextStatus.toLowerCase(),
          resolution,
          assigned_to: authData.user?.id,
          updated_at: new Date().toISOString(),
        },
        "Dispute updated."
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update dispute."
      );
    }
  }

  const title =
    sections.find((item) => item.id === section)?.label ??
    "Overview";

  function renderOverview() {
    const cards = [
      ["Registered users", overview.profiles, Users, "users"],
      [
        "Verification requests",
        overview.user_verifications,
        BadgeCheck,
        "verifications",
      ],
      [
        "Open disputes",
        overview.fix_disputes,
        AlertTriangle,
        "disputes",
      ],
      [
        "NaijaFix services",
        overview.fix_services,
        BriefcaseBusiness,
        "services",
      ],
      ["Trade stores", overview.trade_stores, Store, "stores"],
      [
        "Trade products",
        overview.trade_products,
        Package,
        "products",
      ],
      [
        "Trade orders",
        overview.trade_orders,
        ClipboardList,
        "orders",
      ],
      [
        "Payment records",
        overview.payment_transactions,
        CreditCard,
        "payments",
      ],
    ] as const;

    return (
      <>
        <div className="welcome-row">
          <div>
            <p className="eyebrow">PLATFORM SUMMARY</p>
            <h2>Welcome to AFRINET Admin</h2>
            <p className="muted">
              Monitor marketplace activity and review platform operations.
            </p>
          </div>

          <button
            className="secondary-button"
            onClick={() =>
              setRefreshKey((value) => value + 1)
            }
          >
            <RefreshCw size={16} />
            Refresh data
          </button>
        </div>

        <div className="stats-grid">
          {cards.map(([label, value, Icon, target]) => (
            <button
              className="stat-card"
              key={label}
              onClick={() => setSection(target)}
            >
              <span className="stat-icon">
                <Icon size={19} />
              </span>

              <span className="stat-label">{label}</span>

              <strong>
                {(value ?? 0).toLocaleString("en-NG")}
              </strong>
            </button>
          ))}
        </div>

        <div className="panel note-panel">
          <ShieldCheck size={22} />

          <div>
            <strong>Protected administrator workspace</strong>

            <p className="muted">
              Access is checked against the protected user_roles
              table. Keep administrator permissions restricted to
              trusted accounts.
            </p>
          </div>
        </div>
      </>
    );
  }

  function renderRows() {
    if (loading) {
      return (
        <div className="empty-state">
          <div className="loader" />
          Loading records…
        </div>
      );
    }

    if (filteredRows.length === 0) {
      return (
        <div className="empty-state">
          No records found.
        </div>
      );
    }

    if (section === "verifications") {
      return (
        <div className="record-list">
          {filteredRows.map((row) => (
            <article
              className="record-card"
              key={str(row.id)}
            >
              <div className="record-main">
                <div>
                  <strong>{str(row.legal_name)}</strong>

                  <p className="muted">
                    {str(row.verification_type)} ·{" "}
                    {str(row.document_type)}
                  </p>

                  <p className="muted">
                    User: {str(row.user_id)} · Phone:{" "}
                    {str(row.phone)}
                  </p>

                  <small>
                    Submitted {date(row.created_at)}
                  </small>

                  {row.notes ? (
                    <p className="muted">
                      Note: {str(row.notes)}
                    </p>
                  ) : null}
                </div>

                <span className={statusClass(row.status)}>
                  {str(row.status)}
                </span>
              </div>

              {row.document_path ? (
                <p className="muted">
                  Private document path: {str(row.document_path)}
                </p>
              ) : null}

              {String(row.status) === "pending" && (
                <div className="actions">
                  <button
                    className="small-button approve"
                    onClick={() =>
                      void reviewVerification(row, "approved")
                    }
                  >
                    <Check size={14} />
                    Approve
                  </button>

                  <button
                    className="small-button danger"
                    onClick={() =>
                      void reviewVerification(row, "rejected")
                    }
                  >
                    <X size={14} />
                    Reject
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      );
    }

    if (
      section === "services" ||
      section === "stores" ||
      section === "products"
    ) {
      const table =
        section === "services"
          ? "fix_services"
          : section === "stores"
            ? "trade_stores"
            : "trade_products";

      return (
        <div className="record-list">
          {filteredRows.map((row) => {
            const name = str(row.title ?? row.store_name);

            return (
              <article
                className="record-card"
                key={str(row.id)}
              >
                <div className="record-main">
                  <div>
                    <strong>{name}</strong>

                    <p className="muted">
                      {str(row.category ?? row.location)}
                    </p>

                    <small>
                      Owner:{" "}
                      {str(
                        row.provider_id ??
                          row.owner_id ??
                          row.seller_id
                      )}
                    </small>

                    {row.price !== undefined ? (
                      <p>{money(row.price)}</p>
                    ) : null}
                  </div>

                  <span
                    className={statusClass(
                      row.is_active ? "active" : "inactive"
                    )}
                  >
                    {row.is_active ? "Active" : "Inactive"}
                  </span>
                </div>

                <div className="actions">
                  <button
                    className={
                      row.is_active
                        ? "small-button danger"
                        : "small-button approve"
                    }
                    onClick={() =>
                      void moderateListing(
                        table as
                          | "fix_services"
                          | "trade_stores"
                          | "trade_products",
                        row
                      )
                    }
                  >
                    {row.is_active ? (
                      <Ban size={14} />
                    ) : (
                      <Check size={14} />
                    )}

                    {row.is_active ? "Deactivate" : "Activate"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      );
    }

    if (section === "disputes") {
      return (
        <div className="record-list">
          {filteredRows.map((row) => (
            <article
              className="record-card"
              key={str(row.id)}
            >
              <div className="record-main">
                <div>
                  <strong>{str(row.reason)}</strong>

                  <p className="muted">
                    {str(row.details)}
                  </p>

                  <small>
                    Booking: {str(row.booking_id)} · Opened by:{" "}
                    {str(row.opened_by)}
                  </small>

                  <p className="muted">
                    Resolution: {str(row.resolution)}
                  </p>

                  <small>{date(row.created_at)}</small>
                </div>

                <span className={statusClass(row.status)}>
                  {str(row.status)}
                </span>
              </div>

              <div className="actions">
                <button
                  className="small-button"
                  onClick={() => void updateDispute(row)}
                >
                  Update dispute
                </button>
              </div>
            </article>
          ))}
        </div>
      );
    }

    const columns: Record<string, string[]> = {
      users: [
        "display_name",
        "username",
        "account_type",
        "location",
        "created_at",
      ],
      orders: [
        "id",
        "buyer_id",
        "total_amount",
        "status",
        "created_at",
      ],
      payments: [
        "id",
        "buyer_id",
        "amount",
        "currency",
        "provider",
        "status",
        "created_at",
      ],
      audit: [
        "action",
        "entity_type",
        "entity_id",
        "summary",
        "admin_id",
        "created_at",
      ],
    };

    const keys =
      columns[section] ??
      Object.keys(filteredRows[0]).slice(0, 6);

    return (
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              {keys.map((key) => (
                <th key={key}>
                  {key.replaceAll("_", " ")}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {filteredRows.map((row, index) => (
              <tr
                key={str(row.id ?? `${section}-${index}`)}
              >
                {keys.map((key) => (
                  <td key={key}>
                    {key === "created_at" ||
                    key === "paid_at" ? (
                      date(row[key])
                    ) : key === "amount" ||
                      key === "total_amount" ? (
                      money(row[key])
                    ) : key === "status" ? (
                      <span className={statusClass(row[key])}>
                        {str(row[key])}
                      </span>
                    ) : (
                      <span title={str(row[key])}>
                        {str(row[key])}
                      </span>
                    )}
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
            <small>ADMIN CONSOLE</small>
          </div>
        </div>

        <nav>
          {sections.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              className={
                section === id
                  ? "nav-item selected"
                  : "nav-item"
              }
              onClick={() => {
                setSection(id);
                setSearch("");
                setError("");
                setMessage("");
              }}
            >
              <Icon size={18} />
              <span>{label}</span>
              <ChevronRight
                size={14}
                className="nav-chevron"
              />
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="admin-user">
            <span className="avatar">
              {email.charAt(0).toUpperCase()}
            </span>

            <div>
              <strong>Administrator</strong>
              <small>{email}</small>
            </div>
          </div>

          <button
            className="nav-item signout"
            onClick={onSignOut}
          >
            <LogOut size={17} />
            Sign out
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="topbar">
          <div>
            <p className="eyebrow">
              AFRINET / ADMINISTRATION
            </p>

            <h1>{title}</h1>
          </div>

          <div className="topbar-right">
            <span className="secure-label">
              <ShieldCheck size={15} />
              Secure session
            </span>

            <button
              className="icon-button"
              title="Refresh"
              onClick={() =>
                setRefreshKey((value) => value + 1)
              }
            >
              <RefreshCw size={18} />
            </button>
          </div>
        </header>

        {error && (
          <div className="alert error-alert">
            <AlertTriangle size={17} />
            {error}

            <button onClick={() => setError("")}>
              <X size={15} />
            </button>
          </div>
        )}

        {message && (
          <div className="alert success-alert">
            <Check size={17} />
            {message}

            <button onClick={() => setMessage("")}>
              <X size={15} />
            </button>
          </div>
        )}

        {section === "overview" ? (
          renderOverview()
        ) : (
          <section className="panel records-panel">
            <div className="records-toolbar">
              <div>
                <h2>{title}</h2>

                <p className="muted">
                  {filteredRows.length} records displayed ·
                  up to 150 latest records
                </p>
              </div>

              <div className="toolbar-actions">
                <div className="search-box">
                  <Search size={16} />

                  <input
                    value={search}
                    onChange={(event) =>
                      setSearch(event.target.value)
                    }
                    placeholder="Search records…"
                  />
                </div>

                <button
                  className="secondary-button"
                  onClick={() =>
                    setRefreshKey((value) => value + 1)
                  }
                >
                  <RefreshCw size={15} />
                  Refresh
                </button>
              </div>
            </div>

            {renderRows()}
          </section>
        )}

        <footer className="admin-footer">
          AFRINET Administration · Protect user data and
          administrator credentials.
        </footer>
      </main>
    </div>
  );
}
