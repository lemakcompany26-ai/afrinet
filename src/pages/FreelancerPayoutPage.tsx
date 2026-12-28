import {
  useEffect,
  useState,
  type FormEvent,
} from "react";

import { requireSupabase } from "../lib/supabase";
import "./FinancePages.css";

type Gateway = "paystack" | "flutterwave";

type Wallet = {
  available_kobo: number;
  pending_kobo: number;
};

type Payout = {
  id: string;
  amount_kobo: number;
  currency: string;
  account_name: string;
  account_number_last4: string;
  provider: string;
  status: string;
  admin_note: string | null;
  transfer_reference: string | null;
  created_at: string;
  processed_at: string | null;
};

const naira = (kobo: number) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 2,
  }).format(kobo / 100);

function statusClass(status: string) {
  switch (status.toLowerCase()) {
    case "paid":
      return "status-paid";

    case "approved":
    case "processing":
      return "status-processing";

    case "rejected":
    case "failed":
      return "status-rejected";

    default:
      return "status-pending";
  }
}

export default function FreelancerPayoutPage() {
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [payouts, setPayouts] = useState<Payout[]>([]);

  const [amount, setAmount] = useState("");
  const [bankCode, setBankCode] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [accountName, setAccountName] = useState("");
  const [provider, setProvider] =
    useState<Gateway>("paystack");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadPayoutData() {
    setLoading(true);
    setError("");

    try {
      const db = requireSupabase();

      const {
        data: sessionData,
        error: sessionError,
      } = await db.auth.getSession();

      if (sessionError) throw sessionError;

      const user = sessionData.session?.user;

      if (!user) {
        throw new Error(
          "Please sign in to access freelancer payouts."
        );
      }

      const [walletResult, payoutResult] =
        await Promise.all([
          db
            .from("wallet_accounts")
            .select("available_kobo,pending_kobo")
            .eq("user_id", user.id)
            .maybeSingle(),

          db
            .from("payout_requests")
            .select(
              "id,amount_kobo,currency,account_name,account_number_last4,provider,status,admin_note,transfer_reference,created_at,processed_at"
            )
            .eq("user_id", user.id)
            .order("created_at", { ascending: false })
            .limit(30),
        ]);

      if (walletResult.error) throw walletResult.error;
      if (payoutResult.error) throw payoutResult.error;

      setWallet(
        walletResult.data ?? {
          available_kobo: 0,
          pending_kobo: 0,
        }
      );

      setPayouts(
        (payoutResult.data ?? []) as Payout[]
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load payout information."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadPayoutData();
  }, []);

  async function requestPayout(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setError("");
    setSuccess("");

    const amountNumber = Number(amount);
    const accountDigits = accountNumber.replace(/\D/g, "");

    if (
      !Number.isFinite(amountNumber) ||
      amountNumber < 1000
    ) {
      setError("The minimum withdrawal request is ₦1,000.");
      return;
    }

    if (!Number.isInteger(amountNumber)) {
      setError("Enter a whole amount in naira.");
      return;
    }

    if (!/^\d{10}$/.test(accountDigits)) {
      setError("Enter a valid 10-digit bank account number.");
      return;
    }

    if (!bankCode.trim()) {
      setError("Enter your bank code.");
      return;
    }

    if (accountName.trim().length < 2) {
      setError(
        "Enter the bank account holder's name."
      );
      return;
    }

    if (
      amountNumber * 100 >
      (wallet?.available_kobo ?? 0)
    ) {
      setError(
        "Your available wallet balance is insufficient."
      );
      return;
    }

    setSubmitting(true);

    try {
      const db = requireSupabase();

      const {
        data: sessionData,
        error: sessionError,
      } = await db.auth.getSession();

      if (sessionError) throw sessionError;

      if (!sessionData.session) {
        throw new Error(
          "Your session has expired. Please sign in again."
        );
      }

      const { data, error: functionError } =
        await db.functions.invoke("afrinet-payout-request", {
          body: {
            amount_naira: amountNumber,
            provider,
            bank_code: bankCode.trim(),
            account_number: accountDigits,
            account_name: accountName.trim(),
          },
        });

      if (functionError) throw functionError;

      if (!data?.ok) {
        throw new Error(
          data?.error ||
            "Your payout request could not be submitted."
        );
      }

      setSuccess(
        data.message ||
          "Your payout request has been submitted for administrator review."
      );

      setAmount("");
      setBankCode("");
      setAccountNumber("");
      setAccountName("");

      await loadPayoutData();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Payout request failed."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="finance-page">
      <div className="finance-container">
        <header className="finance-header">
          <div>
            <span className="finance-eyebrow">
              AFRINET FREELANCER
            </span>

            <h1>Withdraw earnings</h1>

            <p>
              Request a withdrawal of your available earnings.
            </p>
          </div>

          <div className="finance-logo">A</div>
        </header>

        {error && (
          <div className="finance-alert error">
            {error}
          </div>
        )}

        {success && (
          <div className="finance-alert success">
            {success}
          </div>
        )}

        <section className="wallet-balance-card">
          <span>Available to withdraw</span>

          <h2>
            {loading
              ? "Loading..."
              : naira(wallet?.available_kobo ?? 0)}
          </h2>

          <div className="wallet-pending">
            Pending balance:{" "}
            {loading
              ? "—"
              : naira(wallet?.pending_kobo ?? 0)}
          </div>
        </section>

        <section className="finance-card">
          <div className="finance-card-heading">
            <h2>Bank withdrawal details</h2>

            <span className="secure-label">
              Private request
            </span>
          </div>

          <form onSubmit={requestPayout}>
            <label htmlFor="payout-amount">
              Withdrawal amount (₦)
            </label>

            <input
              id="payout-amount"
              type="number"
              min="1000"
              step="1"
              placeholder="Enter amount"
              value={amount}
              onChange={(event) =>
                setAmount(event.target.value)
              }
              required
            />

            <label htmlFor="bank-code">
              Bank code
            </label>

            <input
              id="bank-code"
              type="text"
              placeholder="Enter your bank code"
              value={bankCode}
              onChange={(event) =>
                setBankCode(event.target.value)
              }
              required
            />

            <label htmlFor="account-number">
              Account number
            </label>

            <input
              id="account-number"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              maxLength={10}
              placeholder="10-digit account number"
              value={accountNumber}
              onChange={(event) =>
                setAccountNumber(
                  event.target.value
                    .replace(/\D/g, "")
                    .slice(0, 10)
                )
              }
              required
            />

            <label htmlFor="account-name">
              Account holder name
            </label>

            <input
              id="account-name"
              type="text"
              autoComplete="name"
              placeholder="Name on your bank account"
              value={accountName}
              onChange={(event) =>
                setAccountName(event.target.value)
              }
              required
            />

            <label className="gateway-label">
              Payout processing provider
            </label>

            <div className="gateway-options">
              <button
                type="button"
                className={`gateway-option ${
                  provider === "paystack" ? "selected" : ""
                }`}
                onClick={() => setProvider("paystack")}
              >
                <span className="gateway-symbol paystack-symbol">
                  P
                </span>

                <span>
                  <strong>Paystack</strong>
                  <small>
                    Preferred payout provider
                  </small>
                </span>

                <span className="gateway-check">
                  {provider === "paystack" ? "✓" : ""}
                </span>
              </button>

              <button
                type="button"
                className={`gateway-option ${
                  provider === "flutterwave" ? "selected" : ""
                }`}
                onClick={() => setProvider("flutterwave")}
              >
                <span className="gateway-symbol flutter-symbol">
                  F
                </span>

                <span>
                  <strong>Flutterwave</strong>
                  <small>
                    Alternative payout provider
                  </small>
                </span>

                <span className="gateway-check">
                  {provider === "flutterwave" ? "✓" : ""}
                </span>
              </button>
            </div>

            <div className="funding-summary">
              <span>Requested withdrawal</span>

              <strong>
                {amount && Number(amount) > 0
                  ? naira(Math.round(Number(amount) * 100))
                  : "₦0.00"}
              </strong>
            </div>

            <button
              className="finance-primary-button"
              disabled={submitting || loading}
            >
              {submitting
                ? "Submitting request..."
                : "Request withdrawal"}
            </button>

            <p className="finance-footnote">
              Payout requests are reviewed by AFRINET administrators.
              Approval does not mean the bank transfer has already
              been completed.
            </p>
          </form>
        </section>

        <section className="finance-card">
          <div className="finance-card-heading">
            <h2>Withdrawal history</h2>

            <button
              type="button"
              className="text-button"
              onClick={() => void loadPayoutData()}
              disabled={loading}
            >
              Refresh
            </button>
          </div>

          {loading ? (
            <p className="empty-state">
              Loading payout history...
            </p>
          ) : payouts.length === 0 ? (
            <p className="empty-state">
              Your payout requests will appear here.
            </p>
          ) : (
            <div className="finance-history">
              {payouts.map((payout) => (
                <article
                  className="payout-history-item"
                  key={payout.id}
                >
                  <div className="payout-history-top">
                    <div>
                      <strong>
                        {naira(payout.amount_kobo)}
                      </strong>

                      <small>
                        {new Date(
                          payout.created_at
                        ).toLocaleString("en-NG")}
                      </small>
                    </div>

                    <span
                      className={`payout-status ${statusClass(
                        payout.status
                      )}`}
                    >
                      {payout.status}
                    </span>
                  </div>

                  <div className="payout-details">
                    <span>Bank account</span>

                    <strong>
                      {payout.account_name} ••••{" "}
                      {payout.account_number_last4}
                    </strong>
                  </div>

                  <div className="payout-details">
                    <span>Provider</span>
                    <strong>{payout.provider}</strong>
                  </div>

                  {payout.admin_note && (
                    <div className="payout-note">
                      Admin note: {payout.admin_note}
                    </div>
                  )}

                  {payout.transfer_reference && (
                    <div className="payout-details">
                      <span>Transfer reference</span>

                      <strong>
                        {payout.transfer_reference}
                      </strong>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
