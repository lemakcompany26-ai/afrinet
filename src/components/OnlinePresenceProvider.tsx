import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { supabase } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";

type OnlinePerson = {
  user_id: string;
  display_name: string;
  avatar_url: string | null;
  account_type: string;
};

type OnlineContextValue = {
  onlineUsers: Record<string, OnlinePerson>;
  isOnline: (userId?: string | null) => boolean;
};

const OnlineContext = createContext<OnlineContextValue>({
  onlineUsers: {},
  isOnline: () => false,
});

export function OnlinePresenceProvider({
  children,
}: {
  children: ReactNode;
}) {
  const { user, profile } = useAuth();
  const [onlineUsers, setOnlineUsers] = useState<
    Record<string, OnlinePerson>
  >({});

  useEffect(() => {
    if (!supabase || !user) {
      setOnlineUsers({});
      return;
    }

    let active = true;
    let channel: RealtimeChannel | null = null;

    async function connect() {
      if (!supabase || !user) return;

      try {
        await supabase.realtime.setAuth();

        channel = supabase.channel("online:global", {
          config: {
            private: true,
            presence: { key: user.id },
          },
        });

        const updatePresence = () => {
          if (!channel || !active) return;

          const state = channel.presenceState();
          const next: Record<string, OnlinePerson> = {};

          Object.values(state).forEach((entries) => {
            entries.forEach((entry: any) => {
              if (!entry?.user_id) return;

              next[entry.user_id] = {
                user_id: entry.user_id,
                display_name: entry.display_name || "AFRINET member",
                avatar_url: entry.avatar_url || null,
                account_type: entry.account_type || "customer",
              };
            });
          });

          setOnlineUsers(next);
        };

        channel
          .on("presence", { event: "sync" }, updatePresence)
          .on("presence", { event: "join" }, updatePresence)
          .on("presence", { event: "leave" }, updatePresence)
          .subscribe(async (status) => {
            if (status !== "SUBSCRIBED" || !channel || !active) return;

            await channel.track({
              user_id: user.id,
              display_name:
                profile?.full_name ||
                profile?.display_name ||
                user.email?.split("@")[0] ||
                "AFRINET member",
              avatar_url: profile?.avatar_url || null,
              account_type:
                profile?.account_role ||
                profile?.account_type ||
                "customer",
              online_at: new Date().toISOString(),
            });

            updatePresence();
          });
      } catch (error) {
        console.error("AFRINET presence connection failed:", error);
      }
    }

    void connect();

    return () => {
      active = false;
      if (channel && supabase) {
        void supabase.removeChannel(channel);
      }
      setOnlineUsers({});
    };
  }, [user?.id, profile?.full_name, profile?.display_name, profile?.avatar_url]);

  const value = useMemo<OnlineContextValue>(
    () => ({
      onlineUsers,
      isOnline: (userId) =>
        Boolean(userId && onlineUsers[userId]),
    }),
    [onlineUsers]
  );

  return (
    <OnlineContext.Provider value={value}>
      {children}
    </OnlineContext.Provider>
  );
}

export function useOnlineUsers() {
  return useContext(OnlineContext);
}

export function OnlineDot({
  userId,
  size = "normal",
}: {
  userId?: string | null;
  size?: "normal" | "small";
}) {
  const { isOnline } = useOnlineUsers();

  if (!isOnline(userId)) return null;

  return (
    <span
      className={`afr-online-dot ${size === "small" ? "small" : ""}`}
      title="Online now"
      aria-label="Online now"
    />
  );
}

export function OnlineAvatar({
  userId,
  avatarUrl,
  name,
  size = 46,
}: {
  userId?: string | null;
  avatarUrl?: string | null;
  name?: string;
  size?: number;
}) {
  return (
    <span
      className="afr-online-avatar"
      style={{ width: size, height: size }}
    >
      {avatarUrl ? (
        <img src={avatarUrl} alt={name || "User"} />
      ) : (
        <span>{(name || "A").slice(0, 1).toUpperCase()}</span>
      )}
      <OnlineDot userId={userId} />
    </span>
  );
}
