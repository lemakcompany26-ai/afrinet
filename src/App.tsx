
import { useEffect, useState } from "react";
import {
  Link,
  Navigate,
  Outlet,
  Route,
  Routes,
  useNavigate,
} from "react-router-dom";

import { useAuth } from "./context/AuthContext";

import {
  ADMIN_EMAIL,
  adminSupabase,
  clearAdminMfaVerified,
  isAdminMfaVerified,
} from "./lib/adminSupabase";

import AuthGuard from "./components/AuthGuard";
import OnboardingGuard from "./components/OnboardingGuard";
import AppShell from "./components/AppShell";

import LandingPage from "./pages/LandingPage";
import SignInPage from "./pages/SignInPage";
import SignUpPage from "./pages/SignUpPage";
import VerifyRegistrationPage from "./pages/VerifyRegistrationPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import AuthCallbackPage from "./pages/AuthCallbackPage";
import OnboardingPage from "./pages/OnboardingPage";
import CompleteProfilePage from "./pages/CompleteProfilePage";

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

/* Administrator pages */
import AdminLoginPage from "./pages/AdminLoginPage";
import AdminControlCenterPage from "./pages/AdminControlCenterPage";

import WorkspaceEntryPage from "./workspaces/pages/WorkspaceEntryPage";
import WorkspaceSwitcherPage from "./workspaces/pages/WorkspaceSwitcherPage";
import WorkspaceSettingsPage from "./workspaces/pages/WorkspaceSettingsPage";

import CustomerDashboard from "./workspaces/pages/CustomerDashboard";
import ProfessionalDashboard from "./workspaces/pages/ProfessionalDashboard";
import SellerDashboard from "./workspaces/pages/SellerDashboard";

import WorkspaceRoleGuard from "./workspaces/components/WorkspaceRoleGuard";

type AdminStatus = "checking" | "allowed" | "denied" | "error";

function OptionalMarketplaceShell() {
  const { user } = useAuth();

  return user ? <AppShell /> : <Outlet />;
}

/**
 * Independent administrator session.
 * Does not use the customer Supabase authentication session.
 */
function AdminProtectedRoute() {
  const navigate = useNavigate();

  const [status, setStatus] = useState<AdminStatus>("checking");
  const [email, setEmail] = useState(ADMIN_EMAIL);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let active = true;

    async function verifyAdminSession() {
      if (!adminSupabase) {
        if (active) {
          setErrorMessage(
            "Administrator authentication is not configured. Check your Supabase environment variables."
          );
          setStatus("error");
        }
        return;
      }

      try {
        const { data, error } = await adminSupabase.auth.getSession();

        if (error) throw error;

        const user = data.session?.user;

        if (!user) {
          clearAdminMfaVerified();

          if (active) setStatus("denied");
          return;
        }

        if (
          user.email?.toLowerCase() !== ADMIN_EMAIL.toLowerCase()
        ) {
          await adminSupabase.auth.signOut();
          clearAdminMfaVerified();

          if (active) setStatus("denied");
          return;
        }

        if (!isAdminMfaVerified(user.id)) {
          if (active) setStatus("denied");
          return;
        }

        const { data: adminRole, error: roleError } =
          await adminSupabase
            .from("user_roles")
            .select("role")
            .eq("user_id", user.id)
            .eq("role", "admin")
            .maybeSingle();

        if (roleError) throw roleError;

        if (!adminRole) {
          await adminSupabase.auth.signOut();
          clearAdminMfaVerified();

          if (active) setStatus("denied");
          return;
        }

        if (active) {
          setEmail(user.email ?? ADMIN_EMAIL);
          setStatus("allowed");
        }
      } catch (error) {
        if (active) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Administrator access could not be verified."
          );

          setStatus("error");
        }
      }
    }

    void verifyAdminSession();

    return () => {
      active = false;
    };
  }, []);

  async function adminSignOut() {
    clearAdminMfaVerified();

    if (adminSupabase) {
      await adminSupabase.auth.signOut();
    }

    navigate("/admin/login", { replace: true });
  }

  if (status === "checking") {
    return (
      <main className="auth-loading">
        <div className="auth-spinner" />
        <p>Verifying secure administrator session...</p>
      </main>
    );
  }

  if (status === "denied") {
    return <Navigate to="/admin/login" replace />;
  }

  if (status === "error") {
    return (
      <main className="auth-page">
        <section className="auth-card">
          <h1>Admin access could not be verified</h1>

          <p className="auth-description">
            {errorMessage}
          </p>

          <Link
            to="/admin/login"
            className="button button-primary"
          >
            Return to admin login
          </Link>
        </section>
      </main>
    );
  }

  return (
    <AdminControlCenterPage
      email={email}
      onSignOut={adminSignOut}
    />
  );
}

function NotFoundPage() {
  return (
    <main className="not-found-page">
      <div className="not-found-mark">404</div>

      <span className="section-kicker">
        PAGE NOT FOUND
      </span>

      <h1>This page isn't available.</h1>

      <p>
        The page may have moved, or the address may be incorrect.
      </p>

      <Link to="/" className="button button-primary">
        Return home
      </Link>
    </main>
  );
}

export default function App() {
  return (
    <Routes>
      {/* Public pages */}
      <Route path="/" element={<LandingPage />} />

      <Route path="/login" element={<SignInPage />} />
      <Route path="/register" element={<SignUpPage />} />

      <Route
        path="/verify-registration"
        element={<VerifyRegistrationPage />}
      />

      <Route
        path="/forgot-password"
        element={<ForgotPasswordPage />}
      />

      <Route
        path="/reset-password"
        element={<ResetPasswordPage />}
      />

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

      {/* Separate administrator authentication */}
      <Route
        path="/admin/login"
        element={<AdminLoginPage />}
      />

      <Route
        path="/admin"
        element={<AdminProtectedRoute />}
      />

      <Route
        path="/admin/*"
        element={<AdminProtectedRoute />}
      />

      {/* Public marketplace pages */}
      <Route element={<OptionalMarketplaceShell />}>
        <Route
          path="/naijafix"
          element={<NaijaFixPage />}
        />

        <Route
          path="/naijafix/service/:id"
          element={<ServiceDetailsPage />}
        />

        <Route
          path="/naijafix/professional/:professionalId"
          element={<ProfessionalProfilePage />}
        />

        <Route
          path="/naijatrade"
          element={<NaijaTradePage />}
        />

        <Route
          path="/naijatrade/product/:id"
          element={<TradeProductDetailsPage />}
        />

        <Route
          path="/naijatrade/seller/:sellerId"
          element={<TradeSellerStorefrontPage />}
        />
      </Route>

      {/* Authenticated application */}
      <Route element={<AuthGuard />}>
        <Route
          path="/onboarding"
          element={<OnboardingPage />}
        />

        <Route
          path="/complete-profile"
          element={<CompleteProfilePage />}
        />

        <Route element={<OnboardingGuard />}>
          <Route
            path="/account"
            element={<WorkspaceEntryPage />}
          />

          <Route
            path="/workspace"
            element={<WorkspaceEntryPage />}
          />

          <Route
            path="/workspace/switch"
            element={<WorkspaceSwitcherPage />}
          />

          <Route
            path="/workspace/settings"
            element={<WorkspaceSettingsPage />}
          />

          {/* Customer dashboard */}
          <Route
            path="/workspace/customer"
            element={
              <WorkspaceRoleGuard role="customer">
                <CustomerDashboard />
              </WorkspaceRoleGuard>
            }
          />

          {/* Professional dashboard */}
          <Route
            path="/workspace/professional"
            element={
              <WorkspaceRoleGuard role="professional">
                <ProfessionalDashboard />
              </WorkspaceRoleGuard>
            }
          />

          {/* Seller dashboard */}
          <Route
            path="/workspace/seller"
            element={
              <WorkspaceRoleGuard role="seller">
                <SellerDashboard />
              </WorkspaceRoleGuard>
            }
          />

          {/* Main application shell */}
          <Route element={<AppShell />}>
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

            <Route
              path="/bookings"
              element={<BookingsPage />}
            />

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

            <Route
              path="/profile"
              element={<ProfilePage />}
            />

            <Route
              path="/inbox"
              element={<InboxPage />}
            />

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

            <Route
              path="/professional/profile"
              element={<ProfilePage />}
            />

            <Route
              path="/trade/orders"
              element={<TradeOrdersPage />}
            />

            <Route
              path="/trade/order/:id"
              element={<TradeOrderDetailsPage />}
            />
          </Route>
        </Route>
      </Route>

      {/* Fallback */}
      <Route
        path="*"
        element={<NotFoundPage />}
      />
    </Routes>
  );
}
