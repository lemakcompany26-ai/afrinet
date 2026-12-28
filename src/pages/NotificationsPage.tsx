import { useEffect, useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { supabase } from '../lib/supabase';
import {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../lib/social';
import type { AppNotification } from '../types/social';

export default function NotificationsPage() {
  const [items, setItems] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function load() {
    try {
      setItems(await getNotifications());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load notifications.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
    if (!supabase) return;

    let channel: ReturnType<typeof supabase.channel> | undefined;
    let active = true;

    const setup = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || !active) return;

      channel = supabase
        .channel(`notifications-page-${user.id}`)
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'notifications',
            filter: `user_id=eq.${user.id}`,
          },
          () => void load(),
        )
        .subscribe();
    };

    void setup();

    return () => {
      active = false;
      if (channel && supabase) void supabase.removeChannel(channel);
    };
  }, []);

  async function markOne(id: string) {
    try {
      await markNotificationRead(id);
      setItems((current) =>
        current.map((item) =>
          item.id === id ? { ...item, read_at: new Date().toISOString() } : item,
        ),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update notification.');
    }
  }

  async function markAll() {
    try {
      await markAllNotificationsRead();
      setItems((current) =>
        current.map((item) => ({ ...item, read_at: new Date().toISOString() })),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update notifications.');
    }
  }

  if (loading) return <div className="social-page">Loading notifications...</div>;

  return (
    <section className="social-page">
      <div className="social-page-heading">
        <div>
          <span className="social-eyebrow">YOUR UPDATES</span>
          <h1>Notifications</h1>
          <p>Booking, order, account and platform updates.</p>
        </div>
        <button className="social-icon-button" onClick={markAll}>
          <CheckCheck size={18} /> Mark all read
        </button>
      </div>

      {error && <p className="social-message">{error}</p>}

      {items.length === 0 ? (
        <div className="social-empty">
          <Bell size={34} />
          <h3>You're all caught up</h3>
          <p>New AFRINET notifications will appear here.</p>
        </div>
      ) : (
        <div className="social-notification-list">
          {items.map((item) => (
            <article
              key={item.id}
              className={`social-notification-item ${item.read_at ? '' : 'unread'}`}
            >
              <div className="social-feature-icon"><Bell size={18} /></div>
              <div>
                <strong>{item.title}</strong>
                <p>{item.body}</p>
                <time>{new Date(item.created_at).toLocaleString()}</time>
              </div>
              {!item.read_at && (
                <button onClick={() => void markOne(item.id)}>Mark read</button>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
