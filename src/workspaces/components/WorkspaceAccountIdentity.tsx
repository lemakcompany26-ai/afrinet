import { ShieldCheck, UserRound } from "lucide-react";

interface Props {
  name?: string | null;
  username?: string | null;
  email?: string | null;
  avatarUrl?: string | null;
  role: string;
}

export default function WorkspaceAccountIdentity({
  name,
  username,
  email,
  avatarUrl,
  role,
}: Props) {
  return (
    <div className="afr-account-identity">
      <div className="afr-account-identity-avatar">
        {avatarUrl ? (
          <img src={avatarUrl} alt="Your profile" />
        ) : (
          <UserRound size={27} />
        )}
      </div>

      <div className="afr-account-identity-details">
        <strong>{name || "AFRINET member"}</strong>
        {username && <span>@{username}</span>}
        {email && <small>{email}</small>}
        <span className="afr-account-identity-role">
          <ShieldCheck size={12} />
          {role} account
        </span>
      </div>

      <style>{`
        .afr-account-identity {
          display:flex;align-items:center;gap:14px;padding:17px;
          border:1px solid rgba(192,132,252,.2);border-radius:18px;
          background:linear-gradient(120deg,rgba(109,40,217,.2),#17101f 65%);
        }
        .afr-account-identity-avatar {
          display:grid;place-items:center;flex:0 0 58px;width:58px;height:58px;
          overflow:hidden;color:#e9d5ff;border:2px solid rgba(192,132,252,.5);
          border-radius:50%;background:#352047;
        }
        .afr-account-identity-avatar img {width:100%;height:100%;object-fit:cover}
        .afr-account-identity-details {display:grid;gap:4px;min-width:0}
        .afr-account-identity-details strong {color:#fff;font-size:14px}
        .afr-account-identity-details span,.afr-account-identity-details small {
          color:#aa9ab9;font-size:10px;overflow-wrap:anywhere
        }
        .afr-account-identity-details .afr-account-identity-role {
          display:flex;align-items:center;gap:5px;width:max-content;margin-top:3px;
          padding:4px 8px;color:#c4b5fd;border-radius:20px;background:rgba(139,92,246,.15);
          text-transform:capitalize
        }
      `}</style>
    </div>
  );
}
