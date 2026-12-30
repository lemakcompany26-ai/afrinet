
import { useEffect, useState, type ReactNode } from "react";
import {
  Link,
  Navigate,
  Outlet,
  Route,
  Routes,
  useNavigate,
} from "react-router-dom";

import { useAuth } from "./context/AuthContext";
import { supabase } from "./lib/supabase";

import AuthGuard from "./components/AuthGuard";
import OnboardingGuard from "./components/OnboardingGuard";
import AppShell from "./components/AppShell";

import LandingPage from "./pages/LandingPage";
import SignInPage from "./pages/SignInPage";
import SignUpPage from "./pages/SignUpPage";
import AuthCallbackPage from "./pages/AuthCallbackPage";
import OnboardingPage from "./pages/OnboardingPage";
import CompleteProfilePage from "./pages/CompleteProfilePage";

import AccountPage from "./pages/AccountPage";
import NaijaFixPage from "./pages/NaijaFixPage";
import NaijaTradePage from "./pages/NaijaTradePage";
import ServiceDetailsPage from "./pages/ServiceDetailsPage";
import BookingCreatePage from "./pages/BookingCreatePage";
import BookingsPage from "./pages/BookingsPage";
import ProfessionalServicesPage from "./pages/ProfessionalServicesPage";

import TradeProductDetailsPage from "./pages/TradeProductDetailsPage";
import TradeCheckoutPage from "./pages/TradeCheckoutPage";
import TradeOrdersPage from "./pages/TradeOrdersPage";
import TradeOrderDetailsPage from "./pages/TradeOrderDetailsPage";
import TradeStorePage from "./pages/TradeStorePage";
import TradeSellerProductsPage from "./pages/TradeSellerProductsPage";
import TradeSellerStorefrontPage from "./pages/TradeSellerStorefrontPage";
import ProfessionalProfilePage from "./pages/ProfessionalProfilePage";

import ProfilePage from "./pages/ProfilePage";
import InboxPage from "./pages/InboxPage";
import MessagePage from "./pages/MessagePage";
import NotificationsPage from "./pages/NotificationsPage";

import WalletDashboardPage from "./pages/WalletDashboardPage";
import WalletFundingPage from "./pages/WalletFundingPage";
import FreelancerPayoutPage from "./pages/FreelancerPayoutPage";

import AdminDashboard from "./pages/AdminDashboard";
import AdminFinancePage from "./pages/AdminFinancePage";

type AdminStatus = "checking" | "allowed" | "denied" | "error";

function OptionalMarketplaceShell() {
  const { user } = useAuth();

  return user ? <AppShell /> : <Outlet />;
}

function AdminGate({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();

  const [status, setStatus] = useState<AdminStatus>("checking");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;

    async function verifyAdmin() {
      if (loading) return;

      if (!user) {
        if (active) setStatus("denied");
        return;
      }

      if (!supabase) {
        if (active) {
          setMessage("AFRINET Supabase is not configured.");
          setStatus("error");
        }
        return;
      }

      setStatus("checking");
      setMessage("");

      try {
        const { data, error } = await supabase
          .from("user_roles")
          .select("role")
          .eq("user_id", user.id)
          .eq("role", "admin")
          .maybeSingle();

        if (error) throw error;

        if (active) {
          setStatus(data ? "allowed" : "denied");
        }
      } catch (error) {
        if (active) {
          setMessage(
            error instanceof Error
              ? error.message
              : "Administrator verification failed."
          );
          setStatus("error");
        }
      }
    }

    void verifyAdmin();

    return () => {
      active = false;
    };
  }, [user, loading]);

  if (loading || status === "checking") {
    return (
      <main className="auth-loading">
        <div className="auth-spinner" />
        <p>Verifying AFRINET administrator access...</p>
      </main>
    );
  }

  if (status === "denied") {
    return <Navigate to="/account" replace />;
  }

  if (status === "error") {
    return (
      <main className="auth-page">
        <section className="auth-card">
          <div className="auth-brand-mark">A</div>
          <h1>Administrator verification failed</h1>
          <p className="auth-description">{message}</p>
          <Link to="/account" className="button button-primary">
            Return to AFRINET
          </Link>
        </section>
      </main>
    );
  }

  return <>{children}</>;
}

function AdminDashboardRoute() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  async function handleSignOut() {
    await signOut();
    navigate("/login", { replace: true });
  }

  return (
    <AdminDashboard
      email={user?.email ?? "Administrator"}
      onSignOut={handleSignOut}
    />
  );
}

function NotFoundPage() {
  return (
    <main className="not-found-page">
      <div className="not-found-mark">404</div>
      <span className="section-kicker">PAGE NOT FOUND</span>
      <h1>This page isn't available.</h1>
      <p>The page may have moved, or the address may be incorrect.</p>
      <Link to="/" className="button button-primary">
        Return home
      </Link>
    </main>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />

      <Route path="/login" element={<SignInPage />} />
      <Route path="/register" element={<SignUpPage />} />

      {/* Supabase email verification callback */}
      <Route
        path="/auth/callback"
        element={<AuthCallbackPage />}
      />

      <Route
        path="/signin"
        element={<Navigate to="/login" replace />}
      />

      <Route
        path="/signup"
        element={<Navigate to="/register" replace />}
      />

      {/* Public marketplaces */}
      <Route element={<OptionalMarketplaceShell />}>
        <Route path="/naijafix" element={<NaijaFixPage />} />

        <Route
          path="/naijafix/service/:id"
          element={<ServiceDetailsPage />}
        />

        <Route
          path="/naijafix/professional/:professionalId"
          element={<ProfessionalProfilePage />}
        />

        <Route path="/naijatrade" element={<NaijaTradePage />} />

        <Route
          path="/naijatrade/product/:id"
          element={<TradeProductDetailsPage />}
        />

        <Route
          path="/naijatrade/seller/:sellerId"
          element={<TradeSellerStorefrontPage />}
        />
      </Route>

      {/* Authenticated routes */}
      <Route element={<AuthGuard />}>
        <Route path="/onboarding" element={<OnboardingPage />} />

        <Route
          path="/complete-profile"
          element={<CompleteProfilePage />}
        />

        <Route element={<OnboardingGuard />}>
          <Route element={<AppShell />}>
            <Route path="/account" element={<AccountPage />} />

            <Route
              path="/wallet"
              element={<WalletDashboardPage />}
            />

            <Route
              path="/wallet/fund"
              element={<WalletFundingPage />}
            />

            <Route
              path="/freelancer/payout"
              element={<FreelancerPayoutPage />}
            />

            <Route path="/bookings" element={<BookingsPage />} />

            <Route
              path="/naijafix/service/:id/book"
              element={<BookingCreatePage />}
            />

            <Route
              path="/professional/services"
              element={<ProfessionalServicesPage />}
            />

            <Route
              path="/professional/services/new"
              element={<ProfessionalServicesPage />}
            />

            <Route path="/profile" element={<ProfilePage />} />

            <Route path="/inbox" element={<InboxPage />} />

            <Route
              path="/messages/:id"
              element={<MessagePage />}
            />

            <Route
              path="/notifications"
              element={<NotificationsPage />}
            />

            <Route
              path="/naijatrade/checkout/:id"
              element={<TradeCheckoutPage />}
            />

            <Route
              path="/naijatrade/orders"
              element={<TradeOrdersPage />}
            />

            <Route
              path="/naijatrade/orders/:id"
              element={<TradeOrderDetailsPage />}
            />

            <Route
              path="/seller/store"
              element={<TradeStorePage />}
            />

            <Route
              path="/seller/products"
              element={<TradeSellerProductsPage />}
            />
          </Route>
        </Route>

        <Route
          path="/admin"
          element={
            <AdminGate>
              <AdminDashboardRoute />
            </AdminGate>
          }
        />

        <Route
          path="/admin/finance"
          element={
            <AdminGate>
              <AdminFinancePage />
            </AdminGate>
          }
        />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
