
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

/* Public and authentication pages */
import LandingPage from "./pages/LandingPage";
import SignInPage from "./pages/SignInPage";
import SignUpPage from "./pages/SignUpPage";
import VerifyRegistrationPage from "./pages/VerifyRegistrationPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import AuthCallbackPage from "./pages/AuthCallbackPage";
import OnboardingPage from "./pages/OnboardingPage";
import CompleteProfilePage from "./pages/CompleteProfilePage";

/* NaijaFix */
import NaijaFixPage from "./pages/NaijaFixPage";
import ServiceDetailsPage from "./pages/ServiceDetailsPage";
import BookingCreatePage from "./pages/BookingCreatePage";
import BookingsPage from "./pages/BookingsPage";
import ProfessionalServicesPage from "./pages/ProfessionalServicesPage";
import ProfessionalProfilePage from "./pages/ProfessionalProfilePage";

/* NaijaTrade */
import NaijaTradePage from "./pages/NaijaTradePage";
import TradeProductDetailsPage from "./pages/TradeProductDetailsPage";
import TradeCheckoutPage from "./pages/TradeCheckoutPage";
import TradeOrdersPage from "./pages/TradeOrdersPage";
import TradeOrderDetailsPage from "./pages/TradeOrderDetailsPage";
import TradeStorePage from "./pages/TradeStorePage";
import TradeSellerProductsPage from "./pages/TradeSellerProductsPage";
import TradeSellerStorefrontPage from "./pages/TradeSellerStorefrontPage";

/* Customer account and communication */
import ProfilePage from "./pages/ProfilePage";
import InboxPage from "./pages/InboxPage";
import MessagePage from "./pages/MessagePage";
import NotificationsPage from "./pages/NotificationsPage";

/* Wallet and payouts */
import WalletDashboardPage from "./pages/WalletDashboardPage";
import WalletFundingPage from "./pages/WalletFundingPage";
import FreelancerPayoutPage from "./pages/FreelancerPayoutPage";

/* Administrator pages */
import AdminLoginPage from "./pages/AdminLoginPage";
import AdminControlCenterPage from "./pages/AdminControlCenterPage";

/* Workspace pages */
import WorkspaceEntryPage from "./workspaces/pages/WorkspaceEntryPage";
import WorkspaceSwitcherPage from "./workspaces/pages/WorkspaceSwitcherPage";
import WorkspaceSettingsPage from "./workspaces/pages/WorkspaceSettingsPage";

import CustomerDashboard from "./workspaces/pages/CustomerDashboard";
import ProfessionalDashboard from "./workspaces/pages/ProfessionalDashboard";
import SellerDashboard from "./workspaces/pages/SellerDashboard";

import WorkspaceRoleGuard from "./workspaces/components/WorkspaceRoleGuard";

type AdminStatus = "checking" | "allowed" | "denied" | "error";

/**
 * Public marketplace pages can be viewed without authentication.
 * Signed-in users receive the normal application shell.
 */
function OptionalMarketplaceShell() {
  const { user } = useAuth();

  return user ? <AppShell /> : <Outlet />;
}

/**
 * Independent administrator authentication.
 * This does not use the customer authentication session.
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
        const { data, error } =
          await adminSupabase.auth.getSession();

        if (error) throw error;

        const adminUser = data.session?.user;

        if (!adminUser) {
          clearAdminMfaVerified();

          if (active) {
            setStatus("denied");
          }
          return;
        }

        if (
          adminUser.email?.toLowerCase() !==
          ADMIN_EMAIL.toLowerCase()
        ) {
          await adminSupabase.auth.signOut();
          clearAdminMfaVerified();

          if (active) {
            setStatus("denied");
          }
          return;
        }

        if (!isAdminMfaVerified(adminUser.id)) {
          if (active) {
            setStatus("denied");
          }
          return;
        }

        const {
          data: adminRole,
          error: roleError,
        } = await adminSupabase
          .from("user_roles")
          .select("role")
          .eq("user_id", adminUser.id)
          .eq("role", "admin")
          .maybeSingle();

        if (roleError) throw roleError;

        if (!adminRole) {
          await adminSupabase.auth.signOut();
          clearAdminMfaVerified();

          if (active) {
            setStatus("denied");
          }
          return;
        }

        if (active) {
          setEmail(adminUser.email ?? ADMIN_EMAIL);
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

/**
 * Application fallback page.
 */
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
      {/* =====================================================
          PUBLIC LANDING AND AUTHENTICATION
      ====================================================== */}

      <Route
        path="/"
        element={<LandingPage />}
      />

      <Route
        path="/login"
        element={<SignInPage />}
      />

      <Route
        path="/register"
        element={<SignUpPage />}
      />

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

      {/* =====================================================
          SEPARATE ADMINISTRATOR AUTHENTICATION
      ====================================================== */}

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

      {/* =====================================================
          PUBLIC MARKETPLACE PAGES
      ====================================================== */}

      <Route element={<OptionalMarketplaceShell />}>
        {/* NaijaFix marketplace */}

        <Route
          path="/naijafix"
          element={<NaijaFixPage />}
        />

        <Route
          path="/naijafix/service/:id"
          element={<ServiceDetailsPage />}
        />

        {/* Public professional profile */}
        <Route
          path="/naijafix/professional/:professionalId"
          element={<ProfessionalProfilePage />}
        />

        {/* NaijaTrade marketplace */}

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

      {/* =====================================================
          AUTHENTICATED APPLICATION
      ====================================================== */}

      <Route element={<AuthGuard />}>
        {/* Authentication onboarding */}

        <Route
          path="/onboarding"
          element={<OnboardingPage />}
        />

        <Route
          path="/complete-profile"
          element={<CompleteProfilePage />}
        />

        {/* Require completed onboarding */}
        <Route element={<OnboardingGuard />}>
          {/* Workspace entry and account switching */}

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

          {/* =================================================
              CUSTOMER DASHBOARD
          ================================================== */}

          <Route
            path="/workspace/customer"
            element={
              <WorkspaceRoleGuard role="customer">
                <CustomerDashboard />
              </WorkspaceRoleGuard>
            }
          />

          {/* =================================================
              PROFESSIONAL DASHBOARD
          ================================================== */}

          <Route
            path="/workspace/professional"
            element={
              <WorkspaceRoleGuard role="professional">
                <ProfessionalDashboard />
              </WorkspaceRoleGuard>
            }
          />

          {/* =================================================
              SELLER DASHBOARD
          ================================================== */}

          <Route
            path="/workspace/seller"
            element={
              <WorkspaceRoleGuard role="seller">
                <SellerDashboard />
              </WorkspaceRoleGuard>
            }
          />

          {/* =================================================
              MAIN APPLICATION SHELL
          ================================================== */}

          <Route element={<AppShell />}>
            {/* ---------------------------------------------
                WALLET
            ---------------------------------------------- */}

            <Route
              path="/wallet"
              element={<WalletDashboardPage />}
            />

            <Route
              path="/wallet/fund"
              element={<WalletFundingPage />}
            />

            {/* ---------------------------------------------
                BOOKINGS
            ---------------------------------------------- */}

            <Route
              path="/bookings"
              element={<BookingsPage />}
            />

            <Route
              path="/naijafix/service/:id/book"
              element={<BookingCreatePage />}
            />

            {/* ---------------------------------------------
                PROFESSIONAL PROFILE AND SERVICES
            ---------------------------------------------- */}

            <Route
              path="/professional/services"
              element={
                <WorkspaceRoleGuard role="professional">
                  <ProfessionalServicesPage />
                </WorkspaceRoleGuard>
              }
            />

            <Route
              path="/professional/services/new"
              element={
                <WorkspaceRoleGuard role="professional">
                  <ProfessionalServicesPage />
                </WorkspaceRoleGuard>
              }
            />

            {/* Professional profile editor uses the
                freelancer-style service and availability page. */}
            <Route
              path="/professional/profile"
              element={
                <WorkspaceRoleGuard role="professional">
                  <ProfessionalServicesPage />
                </WorkspaceRoleGuard>
              }
            />

            <Route
              path="/freelancer/payout"
              element={
                <WorkspaceRoleGuard role="professional">
                  <FreelancerPayoutPage />
                </WorkspaceRoleGuard>
              }
            />

            {/* ---------------------------------------------
                CUSTOMER PROFILE
            ---------------------------------------------- */}

            <Route
              path="/profile"
              element={
                <WorkspaceRoleGuard role="customer">
                  <ProfilePage />
                </WorkspaceRoleGuard>
              }
            />

            {/* ---------------------------------------------
                SELLER STORE AND PRODUCTS
            ---------------------------------------------- */}

            <Route
              path="/seller/store"
              element={
                <WorkspaceRoleGuard role="seller">
                  <TradeStorePage />
                </WorkspaceRoleGuard>
              }
            />

            <Route
              path="/seller/profile"
              element={
                <WorkspaceRoleGuard role="seller">
                  <TradeStorePage />
                </WorkspaceRoleGuard>
              }
            />

            <Route
              path="/seller/products"
              element={
                <WorkspaceRoleGuard role="seller">
                  <TradeSellerProductsPage />
                </WorkspaceRoleGuard>
              }
            />

            {/* ---------------------------------------------
                TRADE ORDERS AND CHECKOUT
            ---------------------------------------------- */}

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

            {/* Legacy order route compatibility */}
            <Route
              path="/trade/orders"
              element={<TradeOrdersPage />}
            />

            <Route
              path="/trade/order/:id"
              element={<TradeOrderDetailsPage />}
            />

            {/* ---------------------------------------------
                MESSAGES
            ---------------------------------------------- */}

            <Route
              path="/inbox"
              element={<InboxPage />}
            />

            <Route
              path="/messages/:id"
              element={<MessagePage />}
            />

            {/* ---------------------------------------------
                NOTIFICATIONS
            ---------------------------------------------- */}

            <Route
              path="/notifications"
              element={<NotificationsPage />}
            />
          </Route>
        </Route>
      </Route>

      {/* =====================================================
          FALLBACK
      ====================================================== */}

      <Route
        path="*"
        element={<NotFoundPage />}
      />
    </Routes>
  );
}
