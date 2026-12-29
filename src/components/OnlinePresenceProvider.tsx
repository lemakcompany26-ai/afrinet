
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";

export type OnlineUser = {
  user_id: string;
  display_name: string;
  avatar_url: string | null;
  account_type: string;
  online_at: string;
};

type PresenceContextValue = {
  onlineUsers: OnlineUser[];
  isOnline: (userId: string | null | undefined) => boolean;
};

const PresenceContext = createContext<PresenceContextValue>({
  onlineUsers: [],
  isOnline: () => false,
});

export function OnlinePresenceProvider({
  children,
}: {
  children: ReactNode;
}) {
  const { user, profile } = useAuth();
  const [onlineUsers, setOnlineUsers] = useState<OnlineUser[]>([]);

  useEffect(() => {
    if (!supabase || !user) {
      setOnlineUsers([]);
      return;
    }

    let active = true;
    let channel: ReturnType<typeof supabase.channel> | null = null;

    async function connect() {
      const { data } = await supabase!.auth.getSession();
      const token = data.session?.access_token;

      if (!token || !active) return;

      supabase!.realtime.setAuth(token);

      channel = supabase!.channel("online:global", {
        config: {
          private: true,
          presence: { key: user!.id },
        },
      });

      const refreshPresence = () => {
        if (!channel || !active) return;

        const state = channel.presenceState<OnlineUser>();
        const entries: OnlineUser[] = [];

        Object.values(state).forEach((presences) => {
          presences.forEach((presence) => {
            if (presence.user_id) entries.push(presence);
          });
        });

        const unique = new Map<string, OnlineUser>();
        entries.forEach((entry) => unique.set(entry.user_id, entry));

        setOnlineUsers([...unique.values()]);
      };

      channel
        .on("presence", { event: "sync" }, refreshPresence)
        .on("presence", { event: "join" }, refreshPresence)
        .on("presence", { event: "leave" }, refreshPresence)
        .subscribe(async (status) => {
          if (status !== "SUBSCRIBED" || !active || !channel) return;

          await channel.track({
            user_id: user!.id,
            display_name:
              profile?.full_name ||
              profile?.username ||
              "AFRINET member",
            avatar_url: profile?.avatar_url ?? null,
            account_type: profile?.account_type ?? "customer",
            online_at: new Date().toISOString(),
          });

          refreshPresence();
        });
    }

    void connect();

    return () => {
      active = false;
      if (channel && supabase) {
        void supabase.removeChannel(channel);
      }
      setOnlineUsers((current) =>
        current.filter((person) => person.user_id !== user.id)
      );
    };
  }, [
    user?.id,
    profile?.full_name,
    profile?.username,
    profile?.avatar_url,
    profile?.account_type,
  ]);

  const value = useMemo<PresenceContextValue>(
    () => ({
      onlineUsers,
      isOnline: (userId) =>
        Boolean(userId && onlineUsers.some((person) => person.user_id === userId)),
    }),
    [onlineUsers]
  );

  return (
    <PresenceContext.Provider value={value}>
      {children}
    </PresenceContext.Provider>
  );
}

export function useOnlineUsers() {
  return useContext(PresenceContext);
}

export function OnlineDot({
  userId,
  className = "",
}: {
  userId?: string | null;
  className?: string;
}) {
  const { isOnline } = useOnlineUsers();

  if (!isOnline(userId)) return null;

  return (
    <span
      className={`online-dot ${className}`}
      title="Online now"
      aria-label="Online now"
    />
  );
}

export function OnlineAvatar({
  userId,
  avatarUrl,
  displayName,
  size = 48,
}: {
  userId?: string | null;
  avatarUrl?: string | null;
  displayName?: string | null;
  size?: number;
}) {
  const initial = (displayName || "A").slice(0, 1).toUpperCase();

  return (
    <span
      className="online-avatar"
      style={{ width: size, height: size }}
    >
      {avatarUrl ? (
        <img src={avatarUrl} alt={displayName || "User"} />
      ) : (
        <span className="online-avatar-fallback">{initial}</span>
      )}
      <OnlineDot userId={userId} />
    </span>
  );
}
