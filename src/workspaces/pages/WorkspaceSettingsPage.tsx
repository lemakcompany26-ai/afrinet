import {
  Bell,
  BriefcaseBusiness,
  CircleHelp,
  CreditCard,
  LockKeyhole,
  Package,
  Store,
  UserRound,
  Wallet,
  ArrowLeftRight,
} from "lucide-react";
import { Link, Navigate } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import type { WorkspaceRole } from "../types";
import WorkspaceShell from "../components/WorkspaceShell";
import WorkspaceSettingsCard from "../components/WorkspaceSettingsCard";
import WorkspaceSettingsSection from "../components/WorkspaceSettingsSection";
import WorkspaceAccountIdentity from "../components/WorkspaceAccountIdentity";
import WorkspaceSettingsNotice from "../components/WorkspaceSettingsNotice";
import WorkspaceSettingsBackLink from "../components/WorkspaceSettingsBackLink";
import WorkspaceSettingsHeader from "../components/WorkspaceSettingsHeader";
import { getWorkspaceGreeting, getWorkspaceRole } from "../role";

export default function WorkspaceSettingsPage() {
  const { user, profile, loading } = useAuth();

  if (loading) {
    return <main className="afr-workspace-loading">Loading account settings...</main>;
  }

  if (!user) return <Navigate to="/login" replace />;

  const role = getWorkspaceRole(profile?.account_role);
  const rolePath = `/workspace/${role}`;

  const roleLabel: Record<WorkspaceRole, string> = {
    customer: "Customer",
    professional: "Professional",
    seller: "Seller",
  };

  return (
    <WorkspaceShell
      role={role}
      title="ACCOUNT SETTINGS"
      greeting={getWorkspaceGreeting(profile?.full_name)}
      avatarUrl={profile?.avatar_url}
    >
      <WorkspaceSettingsBackLink to={rolePath} />
      <WorkspaceSettingsHeader />

      <WorkspaceAccountIdentity
        name={profile?.full_name}
        username={profile?.username}
        email={user.email}
        avatarUrl={profile?.avatar_url}
        role={roleLabel[role]}
      />

      <WorkspaceSettingsSection
        title="Personal account"
        description="Your identity and account preferences."
      >
        <WorkspaceSettingsCard
          title="Edit profile"
          description="Update your profile photo, name, username, bio and location."
          to="/profile"
          icon={<UserRound size={20} />}
          tone="purple"
        />
        <WorkspaceSettingsCard
          title="Notifications"
          description="View your AFRINET notifications and account updates."
          to="/notifications"
          icon={<Bell size={20} />}
          tone="blue"
        />
      </WorkspaceSettingsSection>

      <WorkspaceSettingsSection
        title="Wallet and payments"
        description="Access your balance, transactions and payment activity."
      >
        <WorkspaceSettingsCard
          title="Wallet"
          description="View your wallet balance and transaction history."
          to="/wallet"
          icon={<Wallet size={20} />}
          tone="green"
        />
        {role !== "customer" && (
          <WorkspaceSettingsCard
            title="Payout centre"
            description="Review your available earnings and payout requests."
            to="/freelancer/payout"
            icon={<CreditCard size={20} />}
            tone="orange"
          />
        )}
      </WorkspaceSettingsSection>

      {role === "professional" && (
        <WorkspaceSettingsSection
          title="Professional workspace"
          description="Manage your public professional presence."
        >
          <WorkspaceSettingsCard
            title="My services"
            description="Manage service listings, pricing and review status."
            to="/professional/services"
            icon={<BriefcaseBusiness size={20} />}
            tone="blue"
          />
          <WorkspaceSettingsCard
            title="Bookings"
            description="Review your customer bookings and requests."
            to="/bookings"
            icon={<CreditCard size={20} />}
            tone="green"
          />
        </WorkspaceSettingsSection>
      )}

      {role === "seller" && (
        <WorkspaceSettingsSection
          title="Seller workspace"
          description="Manage your storefront and product catalogue."
        >
          <WorkspaceSettingsCard
            title="Store details"
            description="Edit your store information and business location."
            to="/seller/store"
            icon={<Store size={20} />}
            tone="orange"
          />
          <WorkspaceSettingsCard
            title="My products"
            description="Manage product listings, stock and prices."
            to="/seller/products"
            icon={<Package size={20} />}
            tone="blue"
          />
        </WorkspaceSettingsSection>
      )}

      <WorkspaceSettingsSection
        title="Account access"
        description="Other account tools and workspace options."
      >
        <WorkspaceSettingsCard
          title="Switch workspace"
          description="Open another workspace if your account has multiple roles."
          to="/workspace/switch"
          icon={<ArrowLeftRight size={20} />}
        />
        <WorkspaceSettingsCard
          title="Help and support"
          description="Return to AFRINET and contact support through the available help channels."
          to="/"
          icon={<CircleHelp size={20} />}
          tone="green"
        />
        <WorkspaceSettingsCard
          title="Password and sign-in"
          description="Open the password recovery flow if you need to reset your password."
          to="/forgot-password"
          icon={<LockKeyhole size={20} />}
          tone="orange"
        />
      </WorkspaceSettingsSection>

      <WorkspaceSettingsNotice>
        Your account role, identity-verification status and marketplace approval
        status are separate. Changing profile details does not automatically
        approve a professional profile, seller store or listing.
      </WorkspaceSettingsNotice>

      <div style={{ marginTop: 16 }}>
        <Link to="/profile" className="afrinet-secondary-action">
          Review personal profile
        </Link>
      </div>
    </WorkspaceShell>
  );
}
