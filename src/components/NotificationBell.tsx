import { useEffect, useState } from 'react';
import { Bell } from 'lucide-react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { getNotifications } from '../lib/social';

export default function NotificationBell() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!supabase) return;

    let channel: ReturnType<typeof supabase.channel> | undefined;
    let active = true;

    const load = async () => {
      try {
        const items = await getNotifications();
        if (active) setCount(items.filter((item) => !item.read_at).length);
      } catch {
        if (active) setCount(0);
      }
    };

    void load();

    const setup = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || !active) return;

      channel = supabase
        .channel(`user-notifications-${user.id}`)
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

  return (
    <Link
      to="/notifications"
      className="social-notification-bell"
      aria-label={`Notifications${count ? `, ${count} unread` : ''}`}
    >
      <Bell size={21} />
      {count > 0 && <span>{count > 99 ? '99+' : count}</span>}
    </Link>
  );
}
