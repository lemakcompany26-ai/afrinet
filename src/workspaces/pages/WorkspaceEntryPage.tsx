import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { getWorkspaceRole } from "../role";

export default function WorkspaceEntryPage() {
  const { profile, loading } = useAuth();

  if (loading) {
    return (
      <main className="auth-loading">
        <div className="auth-spinner" />
        <p>Opening your AFRINET workspace...</p>
      </main>
    );
  }

  const role = profile?.account_role;

  if (role === "both") {
    return <Navigate to="/workspace/switch" replace />;
  }

  return (
    <Navigate
      to={`/workspace/${getWorkspaceRole(role)}`}
      replace
    />
  );
}
