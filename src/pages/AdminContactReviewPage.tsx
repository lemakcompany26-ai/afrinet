import { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  Clock3,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from "lucide-react";

import { supabase } from "../lib/supabase";

type ReviewStatus = "pending" | "approved" | "rejected";

interface ContactSubmission {
  id: string;
  submitted_by: string;
  contact_name: string;
  phone: string | null;
  email: string | null;
  relationship: string | null;
  note: string | null;
  review_status: ReviewStatus;
  review_note: string | null;
  created_at: string;
}

export default function AdminContactReviewPage() {
  const [items, setItems] = useState<ContactSubmission[]>([]);
  const [filter, setFilter] = useState<"all" | ReviewStatus>("pending");
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadSubmissions = useCallback(async () => {
    if (!supabase) {
      setError("AFRINET Supabase is not configured.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      let query = supabase
        .from("contact_review_submissions")
        .select(
          "id,submitted_by,contact_name,phone,email,relationship,note,review_status,review_note,created_at"
        )
        .order("created_at", { ascending: false });

      if (filter !== "all") {
        query = query.eq("review_status", filter);
      }

      const { data, error: queryError } = await query;

      if (queryError) throw queryError;

      setItems((data || []) as ContactSubmission[]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load contact submissions."
      );
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    void loadSubmissions();
  }, [loadSubmissions]);

  async function updateReview(
    item: ContactSubmission,
    status: Exclude<ReviewStatus, "pending">
  ) {
    if (!supabase) return;

    const confirmed = window.confirm(
      status === "approved"
        ? `Approve ${item.contact_name}'s contact submission?`
        : `Reject ${item.contact_name}'s contact submission?`
    );

    if (!confirmed) return;

    try {
      setSavingId(item.id);
      setError("");
      setMessage("");

      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (authError || !authData.user) {
        throw new Error("Your administrator session has expired.");
      }

      const reviewNote = reviewNotes[item.id]?.trim() || null;

      const { error: updateError } = await supabase
        .from("contact_review_submissions")
        .update({
          review_status: status,
          reviewed_by: authData.user.id,
          reviewed_at: new Date().toISOString(),
          review_note: reviewNote,
          updated_at: new Date().toISOString(),
        })
        .eq("id", item.id)
        .eq("review_status", "pending");

      if (updateError) throw updateError;

      setMessage(
        `Contact submission ${status} successfully.`
      );

      await loadSubmissions();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not update this review."
      );
    } finally {
      setSavingId(null);
    }
  }

  const pendingCount = items.filter(
    (item) => item.review_status === "pending"
  ).length;

  return (
    <main className="dashboard-page">
      <section className="dashboard-welcome">
        <div>
          <span className="section-kicker">AFRINET ADMINISTRATION</span>
          <h1>Contact review centre.</h1>
          <p>
            Review contact submissions from AFRINET users. Only authorized
            administrators can access this page.
          </p>
        </div>

        <div className="welcome-symbol">
          <ShieldCheck size={34} />
        </div>
      </section>

      <section className="dashboard-section">
        <div className="section-heading">
          <div>
            <span className="section-kicker">MODERATION</span>
            <h2>Submitted contacts</h2>
          </div>

          <button
            type="button"
            className="button button-secondary"
            onClick={() => void loadSubmissions()}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        <div className="dashboard-action-grid">
          <button
            type="button"
            className="dashboard-action-card"
            onClick={() => setFilter("pending")}
          >
            <span className="action-icon">
              <Clock3 size={22} />
            </span>
            <h3>Pending review</h3>
            <p>Show submissions awaiting a decision.</p>
          </button>

          <button
            type="button"
            className="dashboard-action-card"
            onClick={() => setFilter("approved")}
          >
            <span className="action-icon">
              <CheckCircle2 size={22} />
            </span>
            <h3>Approved</h3>
            <p>Show approved contact submissions.</p>
          </button>

          <button
            type="button"
            className="dashboard-action-card"
            onClick={() => setFilter("rejected")}
          >
            <span className="action-icon">
              <XCircle size={22} />
            </span>
            <h3>Rejected</h3>
            <p>Show rejected contact submissions.</p>
          </button>

          <button
            type="button"
            className="dashboard-action-card"
            onClick={() => setFilter("all")}
          >
            <span className="action-icon">
              <ShieldCheck size={22} />
            </span>
            <h3>All submissions</h3>
            <p>Show every contact submission.</p>
          </button>
        </div>

        <p className="auth-description">
          Current filter: <strong>{filter.toUpperCase()}</strong>
          {filter === "pending" ? ` · ${pendingCount} pending in this view` : ""}
        </p>

        {message && <p className="form-success">{message}</p>}
        {error && <p className="form-error">{error}</p>}

        {loading ? (
          <p>Loading contact submissions...</p>
        ) : items.length === 0 ? (
          <div className="auth-card">
            <h3>No submissions found</h3>
            <p className="auth-description">
              There are no contacts under this filter.
            </p>
          </div>
        ) : (
          <div className="dashboard-action-grid">
            {items.map((item) => (
              <article
                className="dashboard-action-card"
                key={item.id}
              >
                <span className="section-kicker">
                  {item.review_status.toUpperCase()}
                </span>

                <h3>{item.contact_name}</h3>

                <p>
                  <strong>Phone:</strong> {item.phone || "Not provided"}
                </p>

                <p>
                  <strong>Email:</strong> {item.email || "Not provided"}
                </p>

                <p>
                  <strong>Relationship:</strong>{" "}
                  {item.relationship || "Not specified"}
                </p>

                <p>
                  <strong>Reason:</strong> {item.note || "No note supplied"}
                </p>

                <p>
                  <strong>Submitted:</strong>{" "}
                  {new Date(item.created_at).toLocaleString()}
                </p>

                <p className="auth-description">
                  Submission ID: {item.id}
                </p>

                {item.review_status === "pending" ? (
                  <>
                    <label className="form-label">
                      Review note (optional)
                    </label>

                    <textarea
                      className="form-input"
                      rows={3}
                      maxLength={1000}
                      value={reviewNotes[item.id] || ""}
                      onChange={(event) =>
                        setReviewNotes((current) => ({
                          ...current,
                          [item.id]: event.target.value,
                        }))
                      }
                      placeholder="Add a moderation note..."
                    />

                    <button
                      type="button"
                      className="button button-primary"
                      disabled={savingId === item.id}
                      onClick={() =>
                        void updateReview(item, "approved")
                      }
                    >
                      <CheckCircle2 size={17} />
                      {savingId === item.id
                        ? "Saving..."
                        : "Approve contact"}
                    </button>

                    <button
                      type="button"
                      className="button button-secondary"
                      disabled={savingId === item.id}
                      onClick={() =>
                        void updateReview(item, "rejected")
                      }
                    >
                      <XCircle size={17} />
                      Reject submission
                    </button>
                  </>
                ) : (
                  <p className="auth-description">
                    Review note: {item.review_note || "No review note"}
                  </p>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
