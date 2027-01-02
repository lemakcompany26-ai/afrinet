
import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function RoleProfileEntryPage() {
  const { user, profile, loading } = useAuth();

  if (loading) {
    return (
      <main className="auth-loading">
        <div className="auth-spinner" />
        <p>Opening your profile...</p>
      </main>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  if (!profile) {
    return <Navigate to="/complete-profile" replace />;
  }

  switch (profile.account_role) {
    case "customer":
      return <Navigate to="/profile/customer" replace />;

    case "professional":
      return <Navigate to="/professional/services" replace />;

    case "seller":
      return <Navigate to="/seller/store" replace />;

    case "both":
      return <Navigate to="/workspace/switch" replace />;

    default:
      return <Navigate to="/workspace" replace />;
  }
}
