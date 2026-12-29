import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowDownLeft,
  ArrowUpRight,
  ArrowRight,
  RefreshCw,
  ShieldCheck,
  Wallet,
  Clock3,
  CreditCard,
  Banknote,
  ShoppingBag,
  BriefcaseBusiness,
  Activity,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { requireSupabase } from "../lib/supabase";
import "./WalletDashboardPage.css";

type WalletAccount = {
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

type PayoutEntry = {
  id: string;
  amount_kobo: number;
  status: string;
  created_at: string;
};

type DashboardRole = "customer" | "professional" | "seller" | "both";

const formatNaira = (kobo: number) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format((Number(kobo) || 0) / 100);

const formatDate = (value: string) =>
  new Date(value).toLocaleString("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  });

function getRole(profile: {
  account_role?: string | null;
  account_type?: string | null;
} | null): DashboardRole {
  const role = profile?.account_role;

  if (
    role === "customer" ||
    role === "professional" ||
    role === "seller" ||
    role === "both"
  ) {
    return role;
  }

  if (profile?.account_type === "professional") {
    return "professional";
  }

  if (profile?.account_type === "business") {
    return "seller";
  }

  if (profile?.account_type === "both") {
    return "both";
  }

  return "customer";
}

function statusClass(status: string) {
  const normalized = status.toLowerCase();

  if (normalized === "paid" || normalized === "completed") {
    return "wallet-status success";
  }

  if (
    normalized === "approved" ||
    normalized === "processing"
  ) {
    return "wallet-status processing";
  }

  if (
    normalized === "rejected" ||
    normalized === "failed"
  ) {
    return "wallet-status failed";
  }

  return "wallet-status pending";
}

export default function WalletDashboardPage() {
  const { user, profile } = useAuth();

  const [wallet, setWallet] = useState<WalletAccount>({
    available_kobo: 0,
    pending_kobo: 0,
  });

  const [transactions, setTransactions] = useState<LedgerEntry[]>([]);
  const [payouts, setPayouts] = useState<PayoutEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [balanceVisible, setBalanceVisible] = useState(true);

  const role = getRole(profile);

  const canRequestPayout =
    role === "professional" ||
    role === "seller" ||
    role === "both";

  const roleLabel = useMemo(() => {
    if (role === "professional") return "Professional account";
    if (role === "seller") return "Seller account";
    if (role === "both") return "Professional and seller account";
    return "Customer account";
  }, [role]);

  const loadWallet = useCallback(async (manualRefresh = false) => {
    if (!user) {
      setError("Please sign in to access your wallet.");
      setLoading(false);
      return;
    }

    if (manualRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const db = requireSupabase();

      const [walletResult, ledgerResult, payoutResult] =
        await Promise.all([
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
            .limit(8),

          db
            .from("payout_requests")
            .select("id,amount_kobo,status,created_at")
            .eq("user_id", user.id)
            .order("created_at", { ascending: false })
            .limit(5),
        ]);

      if (walletResult.error) throw walletResult.error;
      if (ledgerResult.error) throw ledgerResult.error;
      if (payoutResult.error) throw payoutResult.error;

      setWallet(
        walletResult.data ?? {
          available_kobo: 0,
          pending_kobo: 0,
        }
      );

      setTransactions((ledgerResult.data ?? []) as LedgerEntry[]);
      setPayouts((payoutResult.data ?? []) as PayoutEntry[]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load your wallet information."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  useEffect(() => {
    void loadWallet();
  }, [loadWallet]);

  const totalBalance =
    Number(wallet.available_kobo || 0) +
    Number(wallet.pending_kobo || 0);

  function displayAmount(amount: number) {
    return balanceVisible ? formatNaira(amount) : "₦ ••••••";
  }

  return (
    <main className="wallet-dashboard">
      <div className="wallet-dashboard-inner">
        <header className="wallet-dashboard-header">
          <div>
            <span className="wallet-eyebrow">
              AFRINET FINANCIAL CENTRE
            </span>

            <h1>My wallet</h1>

            <p>
              Manage your money, track transactions and access your
              available funds.
            </p>
          </div>

          <div className="wallet-brand-mark">A</div>
        </header>

        <div className="wallet-account-strip">
          <div className="wallet-account-identity">
            <div className="wallet-account-avatar">
              {profile?.avatar_url ? (
                <img src={profile.avatar_url} alt="" />
              ) : (
                (profile?.full_name || "A")
                  .trim()
                  .slice(0, 1)
                  .toUpperCase()
              )}
            </div>

            <div>
              <strong>
                {profile?.full_name || "AFRINET member"}
              </strong>
              <span>{roleLabel}</span>
            </div>
          </div>

          <span className="wallet-protected-label">
            <ShieldCheck size={15} />
            Protected wallet
          </span>
        </div>

        {error && (
          <div className="wallet-error">
            <strong>Wallet information could not be loaded.</strong>
            <span>{error}</span>

            <button
              type="button"
              onClick={() => void loadWallet(true)}
            >
              Try again
            </button>
          </div>
        )}

        <section className="wallet-main-balance">
          <div className="wallet-balance-top">
            <div>
              <span className="wallet-balance-label">
                Available balance
              </span>

              <button
                type="button"
                className="wallet-visibility-button"
                onClick={() => setBalanceVisible((value) => !value)}
              >
                {balanceVisible ? "Hide balance" : "Show balance"}
              </button>
            </div>

            <div className="wallet-balance-icon">
              <Wallet size={24} />
            </div>
          </div>

          <h2>
            {loading
              ? "Loading..."
              : displayAmount(wallet.available_kobo)}
          </h2>

          <div className="wallet-balance-bottom">
            <span>
              Total wallet value:{" "}
              <strong>
                {loading ? "—" : displayAmount(totalBalance)}
              </strong>
            </span>

            <button
              type="button"
              onClick={() => void loadWallet(true)}
              disabled={refreshing || loading}
              aria-label="Refresh wallet balance"
            >
              <RefreshCw
                size={15}
                className={refreshing ? "wallet-spin" : ""}
              />
              Refresh
            </button>
          </div>
        </section>

        <section className="wallet-balance-summary">
          <article className="wallet-summary-card">
            <div className="wallet-summary-icon available">
              <Wallet size={19} />
            </div>

            <span>Available funds</span>

            <strong>
              {loading
                ? "—"
                : displayAmount(wallet.available_kobo)}
            </strong>

            <small>Funds currently available in your wallet</small>
          </article>

          <article className="wallet-summary-card">
            <div className="wallet-summary-icon pending">
              <Clock3 size={19} />
            </div>

            <span>Pending funds</span>

            <strong>
              {loading
                ? "—"
                : displayAmount(wallet.pending_kobo)}
            </strong>

            <small>Funds currently marked as pending</small>
          </article>
        </section>

        <section className="wallet-actions-section">
          <div className="wallet-section-heading">
            <div>
              <span className="wallet-eyebrow">WALLET SERVICES</span>
              <h2>Manage your money</h2>
            </div>
          </div>

          <div className="wallet-actions-grid">
            <Link
              to="/wallet/fund"
              className="wallet-action-card primary"
            >
              <div className="wallet-action-icon">
                <ArrowDownLeft size={23} />
              </div>

              <div>
                <strong>Fund wallet</strong>
                <span>
                  Add money securely to your AFRINET wallet.
                </span>
              </div>

              <ArrowRight size={19} className="wallet-action-arrow" />
            </Link>

            {canRequestPayout && (
              <Link
                to="/freelancer/payout"
                className="wallet-action-card"
              >
                <div className="wallet-action-icon payout">
                  <ArrowUpRight size={23} />
                </div>

                <div>
                  <strong>Withdraw funds</strong>
                  <span>
                    Request payout of your available earnings.
                  </span>
                </div>

                <ArrowRight
                  size={19}
                  className="wallet-action-arrow"
                />
              </Link>
            )}

            <Link
              to="/naijatrade"
              className="wallet-action-card"
            >
              <div className="wallet-action-icon shopping">
                <ShoppingBag size={22} />
              </div>

              <div>
                <strong>Shop on NaijaTrade</strong>
                <span>
                  Discover products and continue shopping.
                </span>
              </div>

              <ArrowRight
                size={19}
                className="wallet-action-arrow"
              />
            </Link>

            {role === "professional" || role === "both" ? (
              <Link
                to="/professional/services"
                className="wallet-action-card"
              >
                <div className="wallet-action-icon work">
                  <BriefcaseBusiness size={22} />
                </div>

                <div>
                  <strong>My professional services</strong>
                  <span>
                    Manage your services and professional listings.
                  </span>
                </div>

                <ArrowRight
                  size={19}
                  className="wallet-action-arrow"
                />
              </Link>
            ) : null}

            {role === "seller" || role === "both" ? (
              <Link
                to="/seller/products"
                className="wallet-action-card"
              >
                <div className="wallet-action-icon shopping">
                  <ShoppingBag size={22} />
                </div>

                <div>
                  <strong>My seller products</strong>
                  <span>
                    Manage your products and seller listings.
                  </span>
                </div>

                <ArrowRight
                  size={19}
                  className="wallet-action-arrow"
                />
              </Link>
            ) : null}
          </div>
        </section>

        <section className="wallet-activity-section">
          <div className="wallet-section-heading">
            <div>
              <span className="wallet-eyebrow">ACCOUNT ACTIVITY</span>
              <h2>Recent transactions</h2>
            </div>

            <Link to="/wallet/fund" className="wallet-view-link">
              Wallet details <ArrowRight size={15} />
            </Link>
          </div>

          <div className="wallet-activity-card">
            {loading ? (
              <div className="wallet-empty-state">
                Loading transactions...
              </div>
            ) : transactions.length === 0 ? (
              <div className="wallet-empty-state">
                <Activity size={28} />
                <strong>No transactions yet</strong>
                <span>
                  Your wallet activity will appear here when available.
                </span>
              </div>
            ) : (
              transactions.map((entry) => {
                const incoming = entry.amount_kobo >= 0;

                return (
                  <article
                    className="wallet-transaction-row"
                    key={entry.id}
                  >
                    <div
                      className={`wallet-transaction-icon ${
                        incoming ? "incoming" : "outgoing"
                      }`}
                    >
                      {incoming ? (
                        <ArrowDownLeft size={19} />
                      ) : (
                        <ArrowUpRight size={19} />
                      )}
                    </div>

                    <div className="wallet-transaction-info">
                      <strong>
                        {entry.description ||
                          entry.entry_type ||
                          "Wallet transaction"}
                      </strong>

                      <span>{formatDate(entry.created_at)}</span>

                      {entry.reference && (
                        <small>Ref: {entry.reference}</small>
                      )}
                    </div>

                    <strong
                      className={
                        incoming
                          ? "wallet-amount-in"
                          : "wallet-amount-out"
                      }
                    >
                      {incoming ? "+" : ""}
                      {formatNaira(entry.amount_kobo)}
                    </strong>
                  </article>
                );
              })
            )}
          </div>
        </section>

        {canRequestPayout && (
          <section className="wallet-activity-section">
            <div className="wallet-section-heading">
              <div>
                <span className="wallet-eyebrow">
                  PROFESSIONAL / SELLER FINANCE
                </span>
                <h2>Recent payout requests</h2>
              </div>

              <Link
                to="/freelancer/payout"
                className="wallet-view-link"
              >
                View payouts <ArrowRight size={15} />
              </Link>
            </div>

            <div className="wallet-activity-card">
              {loading ? (
                <div className="wallet-empty-state">
                  Loading payout requests...
                </div>
              ) : payouts.length === 0 ? (
                <div className="wallet-empty-state">
                  <Banknote size={27} />
                  <strong>No payout requests yet</strong>
                  <span>
                    Your withdrawal requests will appear here.
                  </span>
                </div>
              ) : (
                payouts.map((payout) => (
                  <article
                    className="wallet-payout-row"
                    key={payout.id}
                  >
                    <div className="wallet-payout-icon">
                      <CreditCard size={19} />
                    </div>

                    <div className="wallet-transaction-info">
                      <strong>
                        {formatNaira(payout.amount_kobo)}
                      </strong>
                      <span>{formatDate(payout.created_at)}</span>
                    </div>

                    <span className={statusClass(payout.status)}>
                      {payout.status}
                    </span>
                  </article>
                ))
              )}
            </div>
          </section>
        )}

        <footer className="wallet-dashboard-footer">
          <ShieldCheck size={17} />
          <span>
            AFRINET wallet balances and transaction records are
            displayed from your authenticated account.
          </span>
        </footer>
      </div>
    </main>
  );
}
