import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, CalendarDays, MapPin } from "lucide-react";
import { getFixService, createFixBooking } from "../lib/marketplace";
import { useAuth } from "../context/AuthContext";
import type { FixService } from "../types/marketplace";

export default function BookingCreatePage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [service, setService] = useState<FixService | null>(null);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    if (!id) return;

    void getFixService(id)
      .then((result) => {
        if (active) setService(result);
      })
      .catch((err) => {
        if (active) setError(
          err instanceof Error ? err.message : "Unable to load service."
        );
      });

    return () => {
      active = false;
    };
  }, [id]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!user) {
      navigate("/login");
      return;
    }

    if (!service) {
      setError("This service is not available.");
      return;
    }

    if (new Date(`${date}T${time}`) <= new Date()) {
      setError("Choose a future date and time.");
      return;
    }

    setBusy(true);

    try {
      await createFixBooking({
        service_id: service.id,
        provider_id: service.provider_id,
        scheduled_date: date,
        scheduled_time: time,
        location: location.trim(),
        description: description.trim(),
      });

      navigate("/bookings", { replace: true });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Booking request failed."
      );
    } finally {
      setBusy(false);
    }
  }

  if (!service && !error) {
    return <div className="marketplace-message">Loading booking details...</div>;
  }

  return (
    <div className="booking-create-page">
      <Link to={id ? `/naijafix/service/${id}` : "/naijafix"} className="back-link">
        <ArrowLeft size={17} /> Back to service
      </Link>

      <section className="booking-form-card">
        <span className="section-kicker">NAIJAFIX BOOKING</span>
        <h1>Request a service</h1>
        <p className="auth-description">
          {service?.title || "Service booking"}
        </p>

        <form className="auth-form" onSubmit={submit}>
          <label htmlFor="booking-date">Preferred date</label>
          <div className="auth-input-wrap">
            <CalendarDays size={17} />
            <input
              id="booking-date"
              type="date"
              min={new Date().toISOString().slice(0, 10)}
              value={date}
              onChange={(event) => setDate(event.target.value)}
              required
            />
          </div>

          <label htmlFor="booking-time">Preferred time</label>
          <input
            id="booking-time"
            type="time"
            value={time}
            onChange={(event) => setTime(event.target.value)}
            required
          />

          <label htmlFor="booking-location">Service address</label>
          <div className="auth-input-wrap">
            <MapPin size={17} />
            <input
              id="booking-location"
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              placeholder="Street, area, city"
              required
            />
          </div>

          <label htmlFor="booking-description">Describe what you need</label>
          <textarea
            id="booking-description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Explain the work or problem..."
            rows={5}
            required
          />

          {error && <p className="auth-error" role="alert">{error}</p>}

          <button className="auth-submit" type="submit" disabled={busy || !service}>
            {busy ? "Sending request..." : "Send booking request"}
          </button>

          <p className="booking-disclaimer">
            This sends a booking request. The professional must accept it before
            the booking is confirmed.
          </p>
        </form>
      </section>
    </div>
  );
}
