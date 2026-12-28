import { useEffect, useState } from "react";
import { CalendarDays, MapPin, Clock3 } from "lucide-react";
import { getMyBookings } from "../lib/marketplace";
import type { FixBooking } from "../types/marketplace";

const statusLabels: Record<FixBooking["status"], string> = {
  pending: "Awaiting response",
  accepted: "Accepted",
  rejected: "Declined",
  completed: "Completed",
  cancelled: "Cancelled",
};

export default function BookingsPage() {
  const [bookings, setBookings] = useState<FixBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const result = await getMyBookings();
        if (active) setBookings(result);
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : "Unable to load bookings.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="bookings-page">
      <span className="section-kicker">YOUR ACTIVITY</span>
      <h1>My bookings</h1>
      <p className="auth-description">
        Keep track of your service requests and appointments.
      </p>

      {loading ? (
        <div className="marketplace-message">Loading your bookings...</div>
      ) : error ? (
        <div className="marketplace-message error-message">{error}</div>
      ) : bookings.length === 0 ? (
        <div className="marketplace-empty">
          <CalendarDays size={32} />
          <h3>No bookings yet</h3>
          <p>Your service requests will appear here when you make a booking.</p>
        </div>
      ) : (
        <div className="booking-list">
          {bookings.map((booking) => (
            <article className="booking-item" key={booking.id}>
              <div className="booking-item-heading">
                <div>
                  <span className="section-kicker">
                    {booking.service?.category || "SERVICE BOOKING"}
                  </span>
                  <h3>{booking.service?.title || "Service request"}</h3>
                </div>
                <span className={`booking-status status-${booking.status}`}>
                  {statusLabels[booking.status]}
                </span>
              </div>

              <p>{booking.description}</p>

              <div className="booking-meta">
                <span><CalendarDays size={14} /> {booking.scheduled_date}</span>
                <span><Clock3 size={14} /> {booking.scheduled_time}</span>
                <span><MapPin size={14} /> {booking.location}</span>
              </div>

              {booking.agreed_price != null && (
                <strong className="booking-price">
                  ₦{booking.agreed_price.toLocaleString("en-NG")}
                </strong>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
