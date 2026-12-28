import {
  useCallback,
  useEffect,
  useState,
} from "react";

import { requireSupabase } from "../lib/supabase";
import "./AdminFinancePage.css";

type Payout = {
  id: string;
  user_id: string;
  amount_kobo: number;
  currency: string;
  bank_code: string | null;
  account_number_last4: string | null;
  account_name: string | null;
  provider: string | null;
  status: string;
  admin_note: string | null;
  created_at: string;
  processed_at: string | null;
  transfer_reference: string | null;
};

type ActionName =
  | "approve_payout"
  | "reject_payout"
  | "confirm_payout_paid";

const money = (kobo: number, currency = "NGN") =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(kobo / 100);

const readableDate = (value: string) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return date.toLocaleString("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

export default function AdminFinancePage() {
  const [payouts, setPayouts] = useState<Payout[]>([]);
  const [loading, setLoading] = useState(true);
  const [workingId, setWorkingId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [filter, setFilter] = useState("all");

  const loadPayouts = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const db = requireSupabase();

      const {
        data,
        error: invokeError,
      } = await db.functions.invoke(
        "afrinet-admin-finance",
        {
          body: {
            action: "list_payouts",
          },
        }
      );

      if (invokeError) throw invokeError;

      if (data?.error) {
        throw new Error(data.error);
      }

      setPayouts(
        Array.isArray(data?.payouts)
          ? (data.payouts as Payout[])
          : []
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load payout requests."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPayouts();
  }, [loadPayouts]);

  const runAction = async (
    payout: Payout,
    action: ActionName,
    extra: Record<string, string> = {}
  ) => {
    const messages: Record<ActionName, string> = {
      approve_payout:
        "Approve this payout for manual bank transfer?",

      reject_payout:
        "Reject this payout? The reserved funds will be returned.",

      confirm_payout_paid:
        "Confirm that you have already completed this bank transfer?",
    };

    if (!window.confirm(messages[action])) {
      return;
    }

    setWorkingId(payout.id);
    setError("");
    setNotice("");

    try {
      const db = requireSupabase();

      const {
        data,
        error: invokeError,
      } = await db.functions.invoke(
        "afrinet-admin-finance",
        {
          body: {
            action,
            payout_id: payout.id,
            ...extra,
          },
        }
      );

      if (invokeError) throw invokeError;

      if (data?.error) {
        throw new Error(data.error);
      }

      if (!data?.ok) {
        throw new Error(
          "The operation was not confirmed."
        );
      }

      setNotice(
        action === "approve_payout"
          ? "Payout approved. Arrange the bank transfer manually."
          : action === "reject_payout"
            ? "Payout rejected. The backend has processed the rejection."
            : "Payout marked as paid and reconciled."
      );

      await loadPayouts();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "The finance operation failed."
      );
    } finally {
      setWorkingId("");
    }
  };

  const rejectPayout = async (payout: Payout) => {
    const reason = window.prompt(
      "Enter the reason for rejecting this payout:"
    );

    if (reason === null) return;

    await runAction(payout, "reject_payout", {
      reason:
        reason.trim() || "Rejected by administrator",
    });
  };

  const confirmPaid = async (payout: Payout) => {
    const reference = window.prompt(
      "Enter the verified bank transfer reference:"
    );

    if (
      reference === null ||
      reference.trim().length < 4
    ) {
      setError(
        "A valid transfer reference is required."
      );
      return;
    }

    await runAction(payout, "confirm_payout_paid", {
      transfer_reference: reference.trim(),
    });
  };

  const visiblePayouts =
    filter === "all"
      ? payouts
      : payouts.filter(
          (payout) => payout.status === filter
        );

  const totalPending = payouts
    .filter((payout) =>
      ["requested", "approved", "processing"].includes(
        payout.status
      )
    )
    .reduce(
      (sum, payout) => sum + payout.amount_kobo,
      0
    );

  const count = (status: string) =>
    payouts.filter(
      (payout) => payout.status === status
    ).length;

  return (
    <main className="afr-finance">
      <header className="afr-finance-header">
        <div>
          <span className="afr-finance-eyebrow">
            AFRINET ADMINISTRATION
          </span>

          <h1>Finance & payouts</h1>

          <p>
            Review freelancer withdrawal requests and
            reconcile transfers.
          </p>
        </div>

        <button
          className="afr-finance-refresh"
          onClick={() => void loadPayouts()}
          disabled={loading}
        >
          {loading ? "Refreshing..." : "↻ Refresh"}
        </button>
      </header>

      {error && (
        <div className="afr-finance-alert error">
          {error}
        </div>
      )}

      {notice && (
        <div className="afr-finance-alert success">
          {notice}
        </div>
      )}

      <section className="afr-finance-stats">
        <article>
          <span>Outstanding requests</span>
          <strong>{count("requested")}</strong>
        </article>

        <article>
          <span>Approved / processing</span>
          <strong>
            {count("approved") + count("processing")}
          </strong>
        </article>

        <article>
          <span>Paid</span>
          <strong>{count("paid")}</strong>
        </article>

        <article className="highlight">
          <span>Outstanding amount</span>
          <strong>{money(totalPending)}</strong>
        </article>
      </section>

      <section className="afr-finance-list">
        <div className="afr-finance-list-head">
          <div>
            <h2>Freelancer withdrawal requests</h2>
            <p>Latest 100 requests</p>
          </div>

          <select
            value={filter}
            onChange={(event) =>
              setFilter(event.target.value)
            }
          >
            <option value="all">All requests</option>
            <option value="requested">New</option>
            <option value="approved">Approved</option>
            <option value="processing">Processing</option>
            <option value="paid">Paid</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        {loading ? (
          <div className="afr-finance-empty">
            Loading payout requests...
          </div>
        ) : visiblePayouts.length === 0 ? (
          <div className="afr-finance-empty">
            No payout requests found.
          </div>
        ) : (
          <div className="afr-finance-cards">
            {visiblePayouts.map((payout) => {
              const busy = workingId === payout.id;

              return (
                <article
                  className="afr-payout-card"
                  key={payout.id}
                >
                  <div className="afr-payout-top">
                    <div>
                      <span className="afr-payout-label">
                        REQUESTED AMOUNT
                      </span>

                      <strong className="afr-payout-amount">
                        {money(
                          payout.amount_kobo,
                          payout.currency || "NGN"
                        )}
                      </strong>
                    </div>

                    <span
                      className={`afr-payout-status ${payout.status}`}
                    >
                      {payout.status}
                    </span>
                  </div>

                  <div className="afr-payout-details">
                    <div>
                      <span>Freelancer ID</span>
                      <strong>{payout.user_id}</strong>
                    </div>

                    <div>
                      <span>Account name</span>
                      <strong>
                        {payout.account_name || "Not supplied"}
                      </strong>
                    </div>

                    <div>
                      <span>Bank code</span>
                      <strong>
                        {payout.bank_code || "—"}
                      </strong>
                    </div>

                    <div>
                      <span>Account ending</span>
                      <strong>
                        {payout.account_number_last4
                          ? `•••• ${payout.account_number_last4}`
                          : "Not available"}
                      </strong>
                    </div>

                    <div>
                      <span>Provider</span>
                      <strong>
                        {payout.provider || "—"}
                      </strong>
                    </div>

                    <div>
                      <span>Submitted</span>
                      <strong>
                        {readableDate(payout.created_at)}
                      </strong>
                    </div>
                  </div>

                  {payout.admin_note && (
                    <p className="afr-payout-note">
                      Admin note: {payout.admin_note}
                    </p>
                  )}

                  {payout.transfer_reference && (
                    <p className="afr-payout-note">
                      Transfer reference:{" "}
                      {payout.transfer_reference}
                    </p>
                  )}

                  <div className="afr-payout-actions">
                    {payout.status === "requested" && (
                      <>
                        <button
                          className="afr-action approve"
                          disabled={busy}
                          onClick={() =>
                            void runAction(
                              payout,
                              "approve_payout",
                              {
                                note:
                                  "Approved for manual bank transfer",
                              }
                            )
                          }
                        >
                          {busy
                            ? "Please wait..."
                            : "Approve"}
                        </button>

                        <button
                          className="afr-action reject"
                          disabled={busy}
                          onClick={() =>
                            void rejectPayout(payout)
                          }
                        >
                          Reject
                        </button>
                      </>
                    )}

                    {[
                      "approved",
                      "processing",
                    ].includes(payout.status) && (
                      <button
                        className="afr-action paid"
                        disabled={busy}
                        onClick={() =>
                          void confirmPaid(payout)
                        }
                      >
                        {busy
                          ? "Please wait..."
                          : "Confirm transfer paid"}
                      </button>
                    )}

                    {payout.status === "paid" && (
                      <span className="afr-completed">
                        ✓ Transfer reconciled
                      </span>
                    )}

                    {payout.status === "rejected" && (
                      <span className="afr-rejected">
                        Request rejected
                      </span>
                    )}
                  </div>

                  <small className="afr-payout-id">
                    Request: {payout.id}
                  </small>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
