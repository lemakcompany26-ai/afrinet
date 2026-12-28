import { useEffect, useState, type FormEvent } from "react";
import { requireSupabase } from "../lib/supabase";
import "./FinancePages.css";

type Gateway = "paystack" | "flutterwave";

type Wallet = {
  available_kobo: number;
  pending_kobo: number;
};

type LedgerEntry = {
  id: string;
  entry_type: string;
  amount_kobo: number;
  description: string | null;
  reference: string | null;
  created_at: string;
};

const naira = (kobo: number) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 2,
  }).format(kobo / 100);

export default function WalletFundingPage() {
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [history, setHistory] = useState<LedgerEntry[]>([]);
  const [amount, setAmount] = useState("");
  const [gateway, setGateway] = useState<Gateway>("paystack");
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function loadWallet() {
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
        throw new Error("Please sign in to access your wallet.");
      }

      const [walletResult, ledgerResult] = await Promise.all([
        db
          .from("wallet_accounts")
          .select("available_kobo,pending_kobo")
          .eq("user_id", user.id)
          .maybeSingle(),

        db
          .from("wallet_ledger")
          .select(
            "id,entry_type,amount_kobo,description,reference,created_at"
          )
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })
          .limit(10),
      ]);

      if (walletResult.error) throw walletResult.error;
      if (ledgerResult.error) throw ledgerResult.error;

      setWallet(
        walletResult.data ?? {
          available_kobo: 0,
          pending_kobo: 0,
        }
      );

      setHistory(
        (ledgerResult.data ?? []) as LedgerEntry[]
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load your wallet."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadWallet();
  }, []);

  async function fundWallet(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setError("");
    setNotice("");

    const amountNumber = Number(amount);

    if (!Number.isFinite(amountNumber) || amountNumber < 100) {
      setError("The minimum wallet funding amount is ₦100.");
      return;
    }

    if (amountNumber > 2_000_000) {
      setError("The maximum wallet funding amount is ₦2,000,000.");
      return;
    }

    if (!Number.isInteger(amountNumber)) {
      setError("Enter a whole amount in naira.");
      return;
    }

    setPaying(true);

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

      const idempotencyKey = crypto.randomUUID();

      const { data, error: functionError } =
        await db.functions.invoke("afrinet-payment-init", {
          body: {
            gateway,
            context_type: "wallet_funding",
            amount_naira: amountNumber,
          },
          headers: {
            "idempotency-key": idempotencyKey,
          },
        });

      if (functionError) throw functionError;

      if (!data?.checkout_url) {
        throw new Error(
          data?.error || "Checkout could not be started."
        );
      }

      const checkoutUrl = new URL(data.checkout_url);

      if (checkoutUrl.protocol !== "https:") {
        throw new Error(
          "The payment gateway returned an invalid checkout URL."
        );
      }

      window.location.assign(checkoutUrl.toString());
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Wallet funding could not start."
      );

      setPaying(false);
    }
  }

  return (
    <main className="finance-page">
      <div className="finance-container">
        <header className="finance-header">
          <div>
            <span className="finance-eyebrow">
              AFRINET WALLET
            </span>

            <h1>Fund your wallet</h1>

            <p>
              Add money securely to pay for services and purchases.
            </p>
          </div>

          <div className="finance-logo">A</div>
        </header>

        {error && (
          <div className="finance-alert error">
            {error}
          </div>
        )}

        {notice && (
          <div className="finance-alert success">
            {notice}
          </div>
        )}

        <section className="wallet-balance-card">
          <span>Available balance</span>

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
            <h2>Add funds</h2>
            <span className="secure-label">
              Secure checkout
            </span>
          </div>

          <form onSubmit={fundWallet}>
            <label htmlFor="fund-amount">
              Amount (₦)
            </label>

            <input
              id="fund-amount"
              type="number"
              min="100"
              max="2000000"
              step="1"
              placeholder="Enter amount"
              value={amount}
              onChange={(event) =>
                setAmount(event.target.value)
              }
              required
            />

            <div className="quick-amounts">
              {[1000, 2000, 5000, 10000].map((value) => (
                <button
                  type="button"
                  key={value}
                  onClick={() => setAmount(String(value))}
                >
                  ₦{value.toLocaleString("en-NG")}
                </button>
              ))}
            </div>

            <label className="gateway-label">
              Choose payment method
            </label>

            <div className="gateway-options">
              <button
                type="button"
                className={`gateway-option ${
                  gateway === "paystack" ? "selected" : ""
                }`}
                onClick={() => setGateway("paystack")}
              >
                <span className="gateway-symbol paystack-symbol">
                  P
                </span>

                <span>
                  <strong>Paystack</strong>
                  <small>
                    Card, transfer and supported methods
                  </small>
                </span>

                <span className="gateway-check">
                  {gateway === "paystack" ? "✓" : ""}
                </span>
              </button>

              <button
                type="button"
                className={`gateway-option ${
                  gateway === "flutterwave" ? "selected" : ""
                }`}
                onClick={() => setGateway("flutterwave")}
              >
                <span className="gateway-symbol flutter-symbol">
                  F
                </span>

                <span>
                  <strong>Flutterwave</strong>
                  <small>Secure online payment</small>
                </span>

                <span className="gateway-check">
                  {gateway === "flutterwave" ? "✓" : ""}
                </span>
              </button>
            </div>

            <div className="funding-summary">
              <span>Amount to fund</span>

              <strong>
                {amount && Number(amount) > 0
                  ? naira(Math.round(Number(amount) * 100))
                  : "₦0.00"}
              </strong>
            </div>

            <button
              className="finance-primary-button"
              disabled={paying || loading}
            >
              {paying
                ? "Connecting to checkout..."
                : "Continue to payment"}
            </button>

            <p className="finance-footnote">
              Your wallet is credited only after AFRINET verifies
              successful payment from the selected gateway.
            </p>
          </form>
        </section>

        <section className="finance-card">
          <div className="finance-card-heading">
            <h2>Recent wallet activity</h2>

            <button
              type="button"
              className="text-button"
              onClick={() => void loadWallet()}
              disabled={loading}
            >
              Refresh
            </button>
          </div>

          {loading ? (
            <p className="empty-state">
              Loading transactions...
            </p>
          ) : history.length === 0 ? (
            <p className="empty-state">
              Your wallet activity will appear here.
            </p>
          ) : (
            <div className="finance-history">
              {history.map((entry) => (
                <div
                  className="history-row"
                  key={entry.id}
                >
                  <div className="history-icon">
                    {entry.amount_kobo >= 0 ? "↓" : "↑"}
                  </div>

                  <div className="history-description">
                    <strong>
                      {entry.description || entry.entry_type}
                    </strong>

                    <small>
                      {new Date(
                        entry.created_at
                      ).toLocaleString("en-NG")}
                    </small>
                  </div>

                  <strong
                    className={
                      entry.amount_kobo >= 0
                        ? "amount-positive"
                        : "amount-negative"
                    }
                  >
                    {entry.amount_kobo >= 0 ? "+" : ""}
                    {naira(entry.amount_kobo)}
                  </strong>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
