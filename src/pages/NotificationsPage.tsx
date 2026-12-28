
import { useEffect, useState } from "react";
import { Bell, CheckCheck } from "lucide-react";

import { supabase } from "../lib/supabase";
import {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "../lib/social";
import type { AppNotification } from "../types/social";

export default function NotificationsPage() {
  const [items, setItems] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    try {
      setError("");
      setItems(await getNotifications());
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load notifications."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const db = supabase;
    let active = true;
    let channel:
      | ReturnType<NonNullable<typeof db>["channel"]>
      | undefined;

    void load();

    if (!db) {
      return () => {
        active = false;
      };
    }

    const setup = async () => {
      try {
        const {
          data: { user },
          error: authError,
        } = await db.auth.getUser();

        if (authError) throw authError;
        if (!user || !active) return;

        channel = db
          .channel(`notifications-page-${user.id}`)
          .on(
            "postgres_changes",
            {
              event: "*",
              schema: "public",
              table: "notifications",
              filter: `user_id=eq.${user.id}`,
            },
            () => {
              if (active) void load();
            }
          )
          .subscribe();
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to subscribe to notifications."
          );
        }
      }
    };

    void setup();

    return () => {
      active = false;

      if (channel) {
        void db.removeChannel(channel);
      }
    };
  }, []);

  async function markOne(id: string) {
    try {
      setError("");
      await markNotificationRead(id);

      setItems((current) =>
        current.map((item) =>
          item.id === id
            ? {
                ...item,
                read_at: new Date().toISOString(),
              }
            : item
        )
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update notification."
      );
    }
  }

  async function markAll() {
    try {
      setError("");
      await markAllNotificationsRead();

      const readAt = new Date().toISOString();

      setItems((current) =>
        current.map((item) => ({
          ...item,
          read_at: readAt,
        }))
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update notifications."
      );
    }
  }

  if (loading) {
    return (
      <div className="social-page">
        Loading notifications...
      </div>
    );
  }

  return (
    <section className="social-page">
      <div className="social-page-heading">
        <div>
          <span className="social-eyebrow">
            YOUR UPDATES
          </span>
          <h1>Notifications</h1>
          <p>
            Booking, order, account and platform updates.
          </p>
        </div>

        <button
          className="social-icon-button"
          onClick={() => void markAll()}
          disabled={
            items.length === 0 ||
            items.every((item) => Boolean(item.read_at))
          }
        >
          <CheckCheck size={18} />
          Mark all read
        </button>
      </div>

      {error && (
        <p className="social-message" role="alert">
          {error}
        </p>
      )}

      {items.length === 0 ? (
        <div className="social-empty">
          <Bell size={34} />
          <h3>You're all caught up</h3>
          <p>
            New AFRINET notifications will appear here.
          </p>
        </div>
      ) : (
        <div className="social-notification-list">
          {items.map((item) => (
            <article
              key={item.id}
              className={`social-notification-item ${
                item.read_at ? "" : "unread"
              }`}
            >
              <div className="social-feature-icon">
                <Bell size={18} />
              </div>

              <div>
                <strong>{item.title}</strong>
                <p>{item.body}</p>
                <time>
                  {new Date(
                    item.created_at
                  ).toLocaleString()}
                </time>
              </div>

              {!item.read_at && (
                <button
                  onClick={() => void markOne(item.id)}
                >
                  Mark read
                </button>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
