import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  ArrowLeft,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Eye,
  EyeOff,
  MessageSquare,
  Plus,
  RefreshCw,
  Save,
  Settings2,
  ShieldAlert,
  Star,
  X,
} from "lucide-react";
import { Link } from "react-router-dom";

import { requireSupabase } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";

import type {
  FixBooking,
  FixDispute,
  FixServiceCategory,
} from "../types/marketplace";

type Section = "overview" | "settings" | "bookings" | "disputes";

type CategoryForm = {
  name: string;
  description: string;
  icon_key: string;
  sort_order: string;
};

const emptyCategory: CategoryForm = {
  name: "",
  description: "",
  icon_key: "briefcase",
  sort_order: "100",
};

function money(value: number) {
  return `₦${Number(value || 0).toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function dateLabel(value?: string | null) {
  if (!value) return "—";

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleString("en-NG", {
        dateStyle: "medium",
        timeStyle: "short",
      });
}

export default function AdminNaijaFixSettingsPage() {
  const { user } = useAuth();

  const [section, setSection] = useState<Section>("overview");

  const [categories, setCategories] = useState<FixServiceCategory[]>([]);
  const [bookings, setBookings] = useState<FixBooking[]>([]);
  const [disputes, setDisputes] = useState<FixDispute[]>([]);

  const [commissionPercent, setCommissionPercent] = useState("0");
  const [categoryForm, setCategoryForm] =
    useState<CategoryForm>(emptyCategory);
  const [editingCategoryId, setEditingCategoryId] = useState("");

  const [counts, setCounts] = useState({
    services: 0,
    bookings: 0,
    disputes: 0,
    reviews: 0,
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState("");

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const db = requireSupabase();

      const [
        categoryResult,
        bookingResult,
        disputeResult,
        settingsResult,
        serviceCount,
        bookingCount,
        disputeCount,
        reviewCount,
      ] = await Promise.all([
        db
          .from("fix_service_categories")
          .select("*")
          .order("sort_order", { ascending: true })
          .order("name", { ascending: true }),

        db
          .from("fix_bookings")
          .select("*, service:fix_services(title,category)")
          .order("created_at", { ascending: false })
          .limit(150),

        db
          .from("fix_disputes")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(150),

        db
          .from("platform_settings")
          .select("fix_commission_bps")
          .eq("id", true)
          .single(),

        db.from("fix_services").select("*", { count: "exact", head: true }),
        db.from("fix_bookings").select("*", { count: "exact", head: true }),
        db
          .from("fix_disputes")
          .select("*", { count: "exact", head: true })
          .in("status", ["open", "investigating"]),
        db.from("fix_reviews").select("*", { count: "exact", head: true }),
      ]);

      const results = [
        categoryResult,
        bookingResult,
        disputeResult,
        settingsResult,
        serviceCount,
        bookingCount,
        disputeCount,
        reviewCount,
      ];

      for (const result of results) {
        if (result.error) throw result.error;
      }

      setCategories((categoryResult.data ?? []) as FixServiceCategory[]);
      setBookings((bookingResult.data ?? []) as FixBooking[]);
      setDisputes((disputeResult.data ?? []) as FixDispute[]);

      setCommissionPercent(
        (
          Number(settingsResult.data.fix_commission_bps ?? 0) / 100
        ).toFixed(2)
      );

      setCounts({
        services: serviceCount.count ?? 0,
        bookings: bookingCount.count ?? 0,
        disputes: disputeCount.count ?? 0,
        reviews: reviewCount.count ?? 0,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load NaijaFix administration."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function saveCommission(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");

    try {
      const percent = Number(commissionPercent);

      if (
        !Number.isFinite(percent) ||
        percent < 0 ||
        percent > 30
      ) {
        throw new Error("Commission must be between 0% and 30%.");
      }

      const db = requireSupabase();

      const { error: updateError } = await db
        .from("platform_settings")
        .update({
          fix_commission_bps: Math.round(percent * 100),
          updated_by: user?.id ?? null,
          updated_at: new Date().toISOString(),
        })
        .eq("id", true);

      if (updateError) throw updateError;

      setNotice("NaijaFix platform commission has been updated.");
      await load();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not save commission settings."
      );
    } finally {
      setSaving(false);
    }
  }

  function startEditCategory(category: FixServiceCategory) {
    setEditingCategoryId(category.id);

    setCategoryForm({
      name: category.name,
      description: category.description,
      icon_key: category.icon_key,
      sort_order: String(category.sort_order),
    });
  }

  function resetCategoryForm() {
    setEditingCategoryId("");
    setCategoryForm(emptyCategory);
  }

  async function saveCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");

    try {
      const name = categoryForm.name.trim();
      const sortOrder = Number(categoryForm.sort_order);

      if (name.length < 2 || name.length > 80) {
        throw new Error("Category name must contain 2 to 80 characters.");
      }

      if (!Number.isInteger(sortOrder)) {
        throw new Error("Enter a whole-number sort order.");
      }

      const db = requireSupabase();

      const payload = {
        name,
        description: categoryForm.description.trim(),
        icon_key: categoryForm.icon_key.trim() || "briefcase",
        sort_order: sortOrder,
        updated_at: new Date().toISOString(),
      };

      const result = editingCategoryId
        ? await db
            .from("fix_service_categories")
            .update(payload)
            .eq("id", editingCategoryId)
            .select()
            .single()
        : await db
            .from("fix_service_categories")
            .insert(payload)
            .select()
            .single();

      if (result.error) throw result.error;

      resetCategoryForm();
      setNotice(
        editingCategoryId
          ? "Service category updated."
          : "New service category created."
      );

      await load();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not save category."
      );
    } finally {
      setSaving(false);
    }
  }

  async function toggleCategory(category: FixServiceCategory) {
    setBusyId(category.id);
    setError("");
    setNotice("");

    try {
      const db = requireSupabase();

      const { error: updateError } = await db
        .from("fix_service_categories")
        .update({
          is_active: !category.is_active,
          updated_at: new Date().toISOString(),
        })
        .eq("id", category.id);

      if (updateError) throw updateError;

      setNotice(
        category.is_active
          ? "Category hidden from customers."
          : "Category is now visible to customers."
      );

      await load();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not update category."
      );
    } finally {
      setBusyId("");
    }
  }

  async function updateDispute(dispute: FixDispute) {
    const nextStatus = window.prompt(
      "Enter dispute status: open, investigating, resolved or closed",
      dispute.status
    );

    if (nextStatus === null) return;

    const allowed = ["open", "investigating", "resolved", "closed"];

    if (!allowed.includes(nextStatus)) {
      setError("Choose a valid dispute status.");
      return;
    }

    const resolution =
      nextStatus === "resolved" || nextStatus === "closed"
        ? window.prompt(
            "Enter the administrator resolution or closing note:",
            dispute.resolution || ""
          )
        : dispute.resolution;

    if (resolution === null) return;

    setBusyId(dispute.id);
    setError("");
    setNotice("");

    try {
      const db = requireSupabase();

      const { error: updateError } = await db
        .from("fix_disputes")
        .update({
          status: nextStatus,
          resolution: resolution ?? "",
          assigned_to: user?.id ?? null,
          updated_at: new Date().toISOString(),
        })
        .eq("id", dispute.id);

      if (updateError) throw updateError;

      setNotice("Dispute record updated.");
      await load();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not update dispute."
      );
    } finally {
      setBusyId("");
    }
  }

  const navigation: {
    id: Section;
    label: string;
    icon: typeof Settings2;
  }[] = [
    { id: "overview", label: "Overview", icon: BriefcaseBusiness },
    { id: "settings", label: "Settings & categories", icon: Settings2 },
    { id: "bookings", label: "All bookings", icon: CalendarDays },
    { id: "disputes", label: "Customer disputes", icon: ShieldAlert },
  ];

  return (
    <main className="admin-naijafix-page">
      <style>{`
        .admin-naijafix-page {
          max-width: 1180px;
          margin: 0 auto;
          padding: 20px 14px 100px;
          color: #f8f5ff;
        }
        .admin-fix-heading {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 12px;
          flex-wrap: wrap;
          margin-bottom: 18px;
        }
        .admin-fix-heading h1 {
          margin: 6px 0;
          font-size: clamp(24px,5vw,34px);
          font-weight: 950;
        }
        .admin-fix-heading p {
          margin: 0;
          color: #a99ab9;
          font-size: 11px;
          line-height: 1.5;
        }
        .admin-fix-heading a {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          color: #c4b5fd;
          text-decoration: none;
          font-size: 11px;
          font-weight: 850;
        }
        .admin-fix-refresh {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          min-height: 37px;
          border: 1px solid #604477;
          border-radius: 10px;
          padding: 8px 11px;
          background: #21172f;
          color: #e8def4;
          font-size: 10px;
          font-weight: 850;
        }
        .admin-fix-nav {
          display: flex;
          gap: 8px;
          overflow-x: auto;
          padding-bottom: 8px;
          margin-bottom: 18px;
        }
        .admin-fix-nav button {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          flex: 0 0 auto;
          min-height: 40px;
          border: 1px solid #604477;
          border-radius: 11px;
          padding: 9px 12px;
          background: #1b1326;
          color: #cbbfda;
          font-size: 10px;
          font-weight: 850;
        }
        .admin-fix-nav button.active {
          border-color: #a3e635;
          background: #24341d;
          color: #e1ffc2;
        }
        .admin-fix-stats {
          display: grid;
          grid-template-columns: repeat(4,minmax(0,1fr));
          gap: 11px;
          margin: 15px 0;
        }
        .admin-fix-stat {
          padding: 15px;
          border: 1px solid #604477;
          border-radius: 15px;
          background: linear-gradient(145deg,#241831,#15101d);
        }
        .admin-fix-stat span {
          display: block;
          color: #a99ab9;
          font-size: 9px;
          font-weight: 800;
        }
        .admin-fix-stat strong {
          display: block;
          margin-top: 7px;
          color: #c4f66a;
          font-size: 25px;
          font-weight: 950;
        }
        .admin-fix-panel {
          margin: 14px 0;
          padding: 16px;
          border: 1px solid #604477;
          border-radius: 17px;
          background: linear-gradient(145deg,#1c1429,#110c19);
        }
        .admin-fix-panel h2 {
          margin: 0 0 13px;
          font-size: 15px;
          font-weight: 900;
        }
        .admin-fix-form {
          display: grid;
          gap: 11px;
        }
        .admin-fix-form label {
          display: grid;
          gap: 6px;
          color: #d9cde7;
          font-size: 10px;
          font-weight: 850;
        }
        .admin-fix-form input,
        .admin-fix-form textarea,
        .admin-fix-form select {
          width: 100%;
          box-sizing: border-box;
          min-height: 40px;
          border: 1px solid #604477;
          border-radius: 10px;
          padding: 10px 11px;
          background: #100b18;
          color: #fff;
          font: inherit;
          font-size: 11px;
        }
        .admin-fix-form textarea {
          min-height: 75px;
        }
        .admin-fix-form input:focus,
        .admin-fix-form textarea:focus,
        .admin-fix-form select:focus {
          border-color: #b18aff;
          outline: none;
        }
        .admin-fix-primary {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          min-height: 41px;
          border: 0;
          border-radius: 10px;
          padding: 9px 13px;
          background: linear-gradient(100deg,#a3e635,#d0ff83);
          color: #17210a;
          font-size: 10px;
          font-weight: 950;
        }
        .admin-fix-primary:disabled {
          opacity: .55;
        }
        .admin-fix-category-list,
        .admin-fix-record-list {
          display: grid;
          gap: 9px;
        }
        .admin-fix-category {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding: 12px;
          border: 1px solid #49365d;
          border-radius: 12px;
          background: #171020;
        }
        .admin-fix-category strong {
          display: block;
          color: #f1e9fa;
          font-size: 11px;
        }
        .admin-fix-category small {
          display: block;
          margin-top: 4px;
          color: #a99ab9;
          font-size: 9px;
        }
        .admin-fix-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }
        .admin-fix-actions button {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          min-height: 32px;
          border: 1px solid #72519b;
          border-radius: 8px;
          padding: 6px 8px;
          background: #302044;
          color: #f3eaff;
          font-size: 9px;
          font-weight: 850;
        }
        .admin-fix-actions button.hide {
          border-color: #8a405b;
          background: #3a1d2b;
          color: #ffc5d4;
        }
        .admin-fix-record {
          padding: 13px;
          border: 1px solid #49365d;
          border-radius: 13px;
          background: #171020;
        }
        .admin-fix-record-top {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 10px;
        }
        .admin-fix-record strong {
          color: #f4ebfc;
          font-size: 11px;
        }
        .admin-fix-record p {
          margin: 6px 0;
          color: #b9abc9;
          font-size: 10px;
          line-height: 1.5;
          overflow-wrap: anywhere;
        }
        .admin-fix-record small {
          color: #91829f;
          font-size: 9px;
        }
        .admin-fix-pill {
          display: inline-flex;
          padding: 5px 8px;
          border-radius: 999px;
          background: #3a2c19;
          color: #ffd78a;
          font-size: 9px;
          font-weight: 900;
          text-transform: uppercase;
        }
        .admin-fix-pill.good {
          background: #1d3828;
          color: #bdf28e;
        }
        .admin-fix-error,
        .admin-fix-notice {
          margin: 12px 0;
          padding: 11px 13px;
          border-radius: 10px;
          font-size: 10px;
          line-height: 1.5;
        }
        .admin-fix-error {
          border: 1px solid #a94e6d;
          background: #351523;
          color: #ffdce7;
        }
        .admin-fix-notice {
          border: 1px solid #668d42;
          background: #192719;
          color: #d8f3bd;
        }
        .admin-fix-empty {
          padding: 25px;
          border: 1px dashed #604477;
          border-radius: 13px;
          color: #a99ab9;
          text-align: center;
          font-size: 11px;
        }
        .admin-fix-section-kicker {
          color: #b99be8;
          font-size: 9px;
          font-weight: 900;
          letter-spacing: .7px;
        }
        @media(max-width:700px) {
          .admin-fix-stats {
            grid-template-columns: repeat(2,minmax(0,1fr));
          }
        }
        @media(max-width:430px) {
          .admin-fix-panel { padding: 12px; }
          .admin-fix-category {
            align-items: flex-start;
            flex-direction: column;
          }
        }
      `}</style>

      <div className="admin-fix-heading">
        <div>
          <Link to="/admin">
            <ArrowLeft size={15} />
            Back to Admin Dashboard
          </Link>
          <span className="admin-fix-section-kicker">
            AFRINET ADMINISTRATION
          </span>
          <h1>NaijaFix control centre</h1>
          <p>
            Manage service categories, commission, bookings and customer
            disputes.
          </p>
        </div>

        <button
          type="button"
          className="admin-fix-refresh"
          onClick={() => void load()}
          disabled={loading}
        >
          <RefreshCw size={14} />
          Refresh
        </button>
      </div>

      <nav className="admin-fix-nav">
        {navigation.map((item) => {
          const Icon = item.icon;

          return (
            <button
              type="button"
              key={item.id}
              className={section === item.id ? "active" : ""}
              onClick={() => setSection(item.id)}
            >
              <Icon size={15} />
              {item.label}
            </button>
          );
        })}
      </nav>

      {error && (
        <div className="admin-fix-error" role="alert">
          {error}
        </div>
      )}

      {notice && (
        <div className="admin-fix-notice" role="status">
          {notice}
        </div>
      )}

      {section === "overview" && (
        <>
          <div className="admin-fix-stats">
            <div className="admin-fix-stat">
              <span>Service listings</span>
              <strong>{counts.services}</strong>
            </div>
            <div className="admin-fix-stat">
              <span>Total bookings</span>
              <strong>{counts.bookings}</strong>
            </div>
            <div className="admin-fix-stat">
              <span>Open disputes</span>
              <strong>{counts.disputes}</strong>
            </div>
            <div className="admin-fix-stat">
              <span>Customer reviews</span>
              <strong>{counts.reviews}</strong>
            </div>
          </div>

          <section className="admin-fix-panel">
            <h2>NaijaFix administration</h2>
            <p>
              Manage marketplace categories and commission settings, monitor
              all customer bookings, and investigate service disputes.
            </p>
            <div className="admin-fix-actions">
              <button type="button" onClick={() => setSection("settings")}>
                <Settings2 size={14} />
                Open settings
              </button>
              <button type="button" onClick={() => setSection("bookings")}>
                <CalendarDays size={14} />
                Review bookings
              </button>
              <button type="button" onClick={() => setSection("disputes")}>
                <ShieldAlert size={14} />
                Review disputes
              </button>
            </div>
          </section>
        </>
      )}

      {section === "settings" && (
        <>
          <section className="admin-fix-panel">
            <span className="admin-fix-section-kicker">
              PLATFORM EARNINGS
            </span>
            <h2>NaijaFix commission</h2>

            <form className="admin-fix-form" onSubmit={saveCommission}>
              <label>
                Commission percentage
                <input
                  type="number"
                  min="0"
                  max="30"
                  step="0.01"
                  value={commissionPercent}
                  onChange={(event) =>
                    setCommissionPercent(event.target.value)
                  }
                  required
                />
              </label>

              <p>
                The commission is calculated by the existing AFRINET escrow
                routine when a customer pays for an accepted booking.
              </p>

              <button
                className="admin-fix-primary"
                type="submit"
                disabled={saving}
              >
                <Save size={15} />
                {saving ? "Saving..." : "Save commission"}
              </button>
            </form>
          </section>

          <section className="admin-fix-panel">
            <span className="admin-fix-section-kicker">
              MARKETPLACE ORGANISATION
            </span>
            <h2>Service categories</h2>

            <form className="admin-fix-form" onSubmit={saveCategory}>
              <label>
                Category name
                <input
                  value={categoryForm.name}
                  onChange={(event) =>
                    setCategoryForm({
                      ...categoryForm,
                      name: event.target.value,
                    })
                  }
                  minLength={2}
                  maxLength={80}
                  required
                />
              </label>

              <label>
                Description
                <textarea
                  value={categoryForm.description}
                  onChange={(event) =>
                    setCategoryForm({
                      ...categoryForm,
                      description: event.target.value,
                    })
                  }
                  maxLength={500}
                />
              </label>

              <div className="admin-fix-form">
                <label>
                  Icon key
                  <select
                    value={categoryForm.icon_key}
                    onChange={(event) =>
                      setCategoryForm({
                        ...categoryForm,
                        icon_key: event.target.value,
                      })
                    }
                  >
                    {[
                      "briefcase",
                      "zap",
                      "droplets",
                      "car",
                      "hammer",
                      "wrench",
                      "sparkles",
                      "paintbrush",
                      "scale",
                      "utensils",
                      "laptop",
                      "shirt",
                    ].map((icon) => (
                      <option value={icon} key={icon}>
                        {icon}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Display order
                  <input
                    type="number"
                    value={categoryForm.sort_order}
                    onChange={(event) =>
                      setCategoryForm({
                        ...categoryForm,
                        sort_order: event.target.value,
                      })
                    }
                    required
                  />
                </label>
              </div>

              <div className="admin-fix-actions">
                <button
                  className="admin-fix-primary"
                  type="submit"
                  disabled={saving}
                >
                  <Save size={14} />
                  {saving
                    ? "Saving..."
                    : editingCategoryId
                      ? "Update category"
                      : "Add category"}
                </button>

                {editingCategoryId && (
                  <button
                    type="button"
                    onClick={resetCategoryForm}
                  >
                    <X size={14} />
                    Cancel edit
                  </button>
                )}
              </div>
            </form>
          </section>

          <section className="admin-fix-panel">
            <h2>Existing categories ({categories.length})</h2>

            {categories.length ? (
              <div className="admin-fix-category-list">
                {categories.map((category) => (
                  <article className="admin-fix-category" key={category.id}>
                    <div>
                      <strong>{category.name}</strong>
                      <small>
                        {category.icon_key} · Order {category.sort_order} ·{" "}
                        {category.is_active ? "Visible to customers" : "Hidden"}
                      </small>
                      {category.description && (
                        <small>{category.description}</small>
                      )}
                    </div>

                    <div className="admin-fix-actions">
                      <button
                        type="button"
                        onClick={() => startEditCategory(category)}
                      >
                        <Save size={13} />
                        Edit
                      </button>
                      <button
                        type="button"
                        className={category.is_active ? "hide" : ""}
                        disabled={busyId === category.id}
                        onClick={() => void toggleCategory(category)}
                      >
                        {category.is_active
                          ? <EyeOff size={13} />
                          : <Eye size={13} />}
                        {category.is_active ? "Hide" : "Show"}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="admin-fix-empty">
                No service categories found.
              </div>
            )}
          </section>
        </>
      )}

      {section === "bookings" && (
        <section className="admin-fix-panel">
          <span className="admin-fix-section-kicker">
            CUSTOMER AND PROFESSIONAL ACTIVITY
          </span>
          <h2>All NaijaFix bookings</h2>

          {bookings.length ? (
            <div className="admin-fix-record-list">
              {bookings.map((booking) => (
                <article className="admin-fix-record" key={booking.id}>
                  <div className="admin-fix-record-top">
                    <div>
                      <strong>
                        {(booking as any).service?.title || "Service booking"}
                      </strong>
                      <p>
                        {booking.id}
                      </p>
                    </div>
                    <span className="admin-fix-pill">
                      {booking.status.replaceAll("_", " ")}
                    </span>
                  </div>

                  <p>
                    Customer: {booking.customer_id}
                  </p>
                  <p>
                    Professional: {booking.provider_id}
                  </p>
                  <p>
                    Appointment: {booking.scheduled_date} ·{" "}
                    {booking.scheduled_time} · {booking.duration_hours} hour(s)
                  </p>
                  <p>
                    Payment: {booking.payment_status} ·{" "}
                    {booking.agreed_price == null
                      ? "Price pending"
                      : money(Number(booking.agreed_price))}
                  </p>
                  <small>Created: {dateLabel(booking.created_at)}</small>
                </article>
              ))}
            </div>
          ) : (
            <div className="admin-fix-empty">No bookings found.</div>
          )}
        </section>
      )}

      {section === "disputes" && (
        <section className="admin-fix-panel">
          <span className="admin-fix-section-kicker">
            CUSTOMER PROTECTION
          </span>
          <h2>NaijaFix disputes</h2>

          {disputes.length ? (
            <div className="admin-fix-record-list">
              {disputes.map((dispute) => (
                <article className="admin-fix-record" key={dispute.id}>
                  <div className="admin-fix-record-top">
                    <div>
                      <strong>{dispute.reason}</strong>
                      <p>Booking: {dispute.booking_id}</p>
                    </div>
                    <span
                      className={`admin-fix-pill ${
                        dispute.status === "resolved" ||
                        dispute.status === "closed"
                          ? "good"
                          : ""
                      }`}
                    >
                      {dispute.status}
                    </span>
                  </div>

                  <p>{dispute.details}</p>
                  <p>Opened by: {dispute.opened_by}</p>
                  <p>Against: {dispute.against_user_id}</p>

                  {dispute.resolution && (
                    <p>Resolution: {dispute.resolution}</p>
                  )}

                  <small>Opened: {dateLabel(dispute.created_at)}</small>

                  <div className="admin-fix-actions" style={{ marginTop: 10 }}>
                    <button
                      type="button"
                      disabled={busyId === dispute.id}
                      onClick={() => void updateDispute(dispute)}
                    >
                      <MessageSquare size={13} />
                      {busyId === dispute.id
                        ? "Updating..."
                        : "Manage dispute"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="admin-fix-empty">
              No NaijaFix disputes have been submitted.
            </div>
          )}
        </section>
      )}

      {loading && (
        <div className="admin-fix-empty">
          Loading NaijaFix administration...
        </div>
      )}
    </main>
  );
}
