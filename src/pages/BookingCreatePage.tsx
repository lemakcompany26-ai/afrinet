import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BadgeCheck,
  CalendarDays,
  CheckCircle2,
  Clock3,
  MapPin,
  ShieldCheck,
  Wallet,
  Wrench,
} from "lucide-react";

import {
  createFixBooking,
  getFixService,
  getProfessionalHours,
} from "../lib/marketplace";

import type {
  FixProfessionalHours,
  FixService,
} from "../types/marketplace";

function localDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function money(value: number) {
  return `₦${Number(value || 0).toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function timeLabel(value: string) {
  if (!value) return "";

  const [hourString, minuteString] = value.split(":");
  const hour = Number(hourString);
  const minute = Number(minuteString);

  if (!Number.isFinite(hour) || !Number.isFinite(minute)) return value;

  const date = new Date();
  date.setHours(hour, minute, 0, 0);

  return date.toLocaleTimeString("en-NG", {
    hour: "numeric",
    minute: "2-digit",
  });
}

function weekdayName(value: number) {
  return [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ][value];
}

export default function BookingCreatePage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();

  const [service, setService] = useState<FixService | null>(null);
  const [hours, setHours] = useState<FixProfessionalHours[]>([]);

  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [duration, setDuration] = useState(1);

  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError("");

      try {
        const result = await getFixService(id);

        if (!result) {
          throw new Error("This service is no longer available.");
        }

        const schedule = await getProfessionalHours(result.provider_id);

        if (!active) return;

        setService(result);
        setHours(schedule);

        const minimum = Number(result.minimum_duration_hours ?? 1);
        setDuration(minimum);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load this service."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    if (id) void load();

    return () => {
      active = false;
    };
  }, [id]);

  const minimumDuration = Number(
    service?.minimum_duration_hours ?? 1
  );

  const maximumDuration = Number(
    service?.maximum_duration_hours ?? 24
  );

  const durationOptions = useMemo(() => {
    const options: number[] = [];

    for (
      let value = minimumDuration;
      value <= maximumDuration + 0.001;
      value += 0.5
    ) {
      options.push(Number(value.toFixed(2)));
    }

    if (!options.includes(minimumDuration)) {
      options.unshift(minimumDuration);
    }

    return options;
  }, [minimumDuration, maximumDuration]);

  const selectedDay = date
    ? new Date(`${date}T12:00:00`).getDay()
    : null;

  const selectedDayHours =
    selectedDay == null
      ? undefined
      : hours.find((item) => item.weekday === selectedDay);

  const scheduleConfigured = hours.length > 0;

  const estimatedTotal = useMemo(() => {
    if (!service || service.price == null) return null;

    if (service.price_type === "hourly") {
      return Number(service.price) * duration;
    }

    if (service.price_type === "fixed") {
      return Number(service.price);
    }

    return null;
  }, [service, duration]);

  function validateSchedule() {
    if (!service) return "This service is unavailable.";

    if (!date || !time) {
      return "Choose your preferred date and start time.";
    }

    const start = new Date(`${date}T${time}:00`);

    if (Number.isNaN(start.getTime()) || start <= new Date()) {
      return "Choose a future date and start time.";
    }

    if (
      duration < minimumDuration ||
      duration > maximumDuration
    ) {
      return "Choose a work duration within the professional's service limits.";
    }

    if (selectedDayHours) {
      if (!selectedDayHours.is_available) {
        return "This professional is not available on the selected day.";
      }

      const startMinutes =
        Number(time.slice(0, 2)) * 60 +
        Number(time.slice(3, 5));

      const openMinutes =
        Number(selectedDayHours.opens_at.slice(0, 2)) * 60 +
        Number(selectedDayHours.opens_at.slice(3, 5));

      const closeMinutes =
        Number(selectedDayHours.closes_at.slice(0, 2)) * 60 +
        Number(selectedDayHours.closes_at.slice(3, 5));

      const endMinutes = startMinutes + duration * 60;

      if (
        startMinutes < openMinutes ||
        endMinutes > closeMinutes
      ) {
        return "Your selected time and work duration are outside the professional's working hours.";
      }
    }

    return "";
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!service || busy) return;

    const scheduleError = validateSchedule();

    if (scheduleError) {
      setError(scheduleError);
      return;
    }

    if (location.trim().length < 5) {
      setError("Enter the full address where the work will take place.");
      return;
    }

    if (description.trim().length < 5) {
      setError("Describe the work you need.");
      return;
    }

    setBusy(true);

    try {
      const booking = await createFixBooking({
        service_id: service.id,
        provider_id: service.provider_id,
        scheduled_date: date,
        scheduled_time: time,
        duration_hours: duration,
        location: location.trim(),
        description: description.trim(),
      });

      navigate("/bookings", {
        replace: true,
        state: { newBookingId: booking.id },
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Booking request could not be submitted."
      );
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <main className="fix-booking-page">
        <div className="fix-booking-loading">
          <span className="fix-booking-spinner" />
          <p>Preparing your booking...</p>
        </div>
      </main>
    );
  }

  if (!service) {
    return (
      <main className="fix-booking-page">
        <div className="fix-booking-error">
          <Wrench size={30} />
          <h2>Service unavailable</h2>
          <p>{error || "This service could not be loaded."}</p>
          <Link to="/naijafix">Back to NaijaFix</Link>
        </div>
      </main>
    );
  }

  const priceDescription =
    service.price_type === "quote"
      ? "Professional quote required"
      : service.price_type === "hourly"
        ? `${money(Number(service.price))} per hour`
        : money(Number(service.price));

  return (
    <main className="fix-booking-page">
      <style>{`
        .fix-booking-page {
          max-width: 760px;
          margin: 0 auto;
          padding-bottom: 110px;
          color: #f8f5ff;
        }
        .fix-booking-back {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          color: #c4b5fd;
          text-decoration: none;
          font-size: 12px;
          font-weight: 850;
          margin-bottom: 19px;
        }
        .fix-booking-heading {
          margin: 5px 0 7px;
          font-size: clamp(25px,6vw,34px);
          font-weight: 950;
          letter-spacing: -1px;
        }
        .fix-booking-subtitle {
          margin: 0 0 20px;
          color: #b8adc7;
          font-size: 13px;
          line-height: 1.6;
        }
        .fix-booking-card {
          padding: 16px;
          margin-bottom: 14px;
          border: 1px solid #72519b66;
          border-radius: 20px;
          background: linear-gradient(145deg,#1c1429,#110c19);
          box-shadow: 0 12px 35px #0003;
        }
        .fix-booking-service {
          display: grid;
          grid-template-columns: 78px minmax(0,1fr);
          align-items: center;
          gap: 13px;
        }
        .fix-booking-service img,
        .fix-booking-service-placeholder {
          width: 78px;
          height: 78px;
          border-radius: 15px;
          object-fit: cover;
          background: #352348;
        }
        .fix-booking-service-placeholder {
          display: grid;
          place-items: center;
          color: #c4f66a;
        }
        .fix-booking-service h2 {
          margin: 0 0 5px;
          font-size: 15px;
          line-height: 1.4;
        }
        .fix-booking-service p {
          margin: 4px 0;
          color: #b8adc7;
          font-size: 11px;
        }
        .fix-booking-price {
          color: #c4f66a !important;
          font-size: 14px !important;
          font-weight: 950;
        }
        .fix-booking-verified {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          color: #c5eaa2;
          font-size: 10px;
          font-weight: 800;
        }
        .fix-booking-title {
          display: flex;
          align-items: center;
          gap: 9px;
          margin: 0 0 14px;
          font-size: 15px;
          font-weight: 900;
        }
        .fix-booking-title svg {
          color: #c4f66a;
        }
        .fix-booking-form {
          display: grid;
          gap: 13px;
        }
        .fix-booking-form label {
          display: grid;
          gap: 7px;
          color: #e8def4;
          font-size: 12px;
          font-weight: 800;
        }
        .fix-booking-form input,
        .fix-booking-form textarea,
        .fix-booking-form select {
          width: 100%;
          box-sizing: border-box;
          min-height: 46px;
          border: 1px solid #604477;
          border-radius: 12px;
          padding: 12px 13px;
          background: #100b18;
          color: #fff;
          outline: none;
          font: inherit;
          font-size: 13px;
          color-scheme: dark;
        }
        .fix-booking-form textarea {
          min-height: 105px;
          resize: vertical;
        }
        .fix-booking-form input:focus,
        .fix-booking-form textarea:focus,
        .fix-booking-form select:focus {
          border-color: #b18aff;
          box-shadow: 0 0 0 3px #9d72e522;
        }
        .fix-booking-grid {
          display: grid;
          grid-template-columns: repeat(2,minmax(0,1fr));
          gap: 12px;
        }
        .fix-booking-hours {
          display: flex;
          flex-wrap: wrap;
          gap: 7px;
          margin-top: 10px;
        }
        .fix-booking-hours span {
          padding: 7px 10px;
          border: 1px solid #61467a;
          border-radius: 999px;
          background: #281c38;
          color: #d9c8ed;
          font-size: 10px;
          font-weight: 800;
        }
        .fix-booking-info {
          display: flex;
          align-items: flex-start;
          gap: 9px;
          margin-top: 12px;
          padding: 12px;
          border-radius: 12px;
          background: #21172f;
          color: #cbbfda;
          font-size: 11px;
          line-height: 1.55;
        }
        .fix-booking-info svg {
          flex: 0 0 auto;
          color: #c4f66a;
        }
        .fix-booking-total {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 14px;
          border: 1px solid #668d4277;
          border-radius: 14px;
          background: #192719;
        }
        .fix-booking-total small {
          display: block;
          color: #c1d2b2;
          font-size: 10px;
          margin-bottom: 4px;
        }
        .fix-booking-total strong {
          color: #e3ffc1;
          font-size: 20px;
          font-weight: 950;
        }
        .fix-booking-total svg {
          color: #c4f66a;
        }
        .fix-booking-submit {
          width: 100%;
          min-height: 52px;
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 9px;
          border: 0;
          border-radius: 15px;
          background: linear-gradient(100deg,#a3e635,#d0ff83);
          color: #17210a;
          font-size: 13px;
          font-weight: 950;
        }
        .fix-booking-submit:disabled {
          opacity: .55;
          cursor: not-allowed;
        }
        .fix-booking-error {
          margin: 12px 0;
          padding: 12px 14px;
          border: 1px solid #a94e6d;
          border-radius: 12px;
          background: #351523;
          color: #ffdce7;
          font-size: 12px;
          line-height: 1.5;
        }
        .fix-booking-disclaimer {
          margin: 11px 0 0;
          color: #a99ab9;
          font-size: 10px;
          line-height: 1.55;
          text-align: center;
        }
        .fix-booking-loading {
          display: grid;
          place-items: center;
          min-height: 230px;
          color: #c4b5fd;
        }
        .fix-booking-spinner {
          width: 27px;
          height: 27px;
          border: 3px solid #4b3765;
          border-top-color: #c4f66a;
          border-radius: 50%;
          animation: fixBookingSpin .8s linear infinite;
        }
        @keyframes fixBookingSpin {
          to { transform: rotate(360deg); }
        }
        .fix-booking-error a {
          display: inline-block;
          margin-top: 10px;
          color: #c4f66a;
          font-weight: 900;
        }
        @media(max-width:440px) {
          .fix-booking-card { padding: 13px; }
          .fix-booking-grid { grid-template-columns: 1fr; }
        }
      `}</style>

      <Link
        to={`/naijafix/service/${service.id}`}
        className="fix-booking-back"
      >
        <ArrowLeft size={17} />
        Back to service
      </Link>

      <span className="section-kicker">NAIJAFIX · BOOK A PROFESSIONAL</span>
      <h1 className="fix-booking-heading">Schedule your service</h1>
      <p className="fix-booking-subtitle">
        Select when the professional should arrive and how many hours the job
        is expected to take.
      </p>

      <section className="fix-booking-card">
        <div className="fix-booking-service">
          {service.image_url ? (
            <img src={service.image_url} alt={service.title} />
          ) : (
            <div className="fix-booking-service-placeholder">
              <Wrench size={27} />
            </div>
          )}

          <div>
            <h2>{service.title}</h2>
            <p>{service.provider_name || "AFRINET professional"}</p>
            <p className="fix-booking-price">{priceDescription}</p>
            <span className="fix-booking-verified">
              <BadgeCheck size={13} />
              Reviewed listing
            </span>
          </div>
        </div>
      </section>

      <form onSubmit={submit}>
        <section className="fix-booking-card">
          <h2 className="fix-booking-title">
            <CalendarDays size={19} />
            Choose appointment
          </h2>

          <div className="fix-booking-form">
            <div className="fix-booking-grid">
              <label>
                Service date
                <input
                  type="date"
                  min={localDateString()}
                  value={date}
                  onChange={(event) => {
                    setDate(event.target.value);
                    setError("");
                  }}
                  required
                />
              </label>

              <label>
                Arrival time
                <input
                  type="time"
                  value={time}
                  onChange={(event) => {
                    setTime(event.target.value);
                    setError("");
                  }}
                  required
                />
              </label>
            </div>

            <label>
              Expected work duration
              <select
                value={duration}
                onChange={(event) => setDuration(Number(event.target.value))}
                required
              >
                {durationOptions.map((value) => (
                  <option value={value} key={value}>
                    {value} {value === 1 ? "hour" : "hours"}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {date && (
            <div className="fix-booking-info">
              <Clock3 size={17} />
              <span>
                {selectedDayHours
                  ? selectedDayHours.is_available
                    ? `${weekdayName(selectedDay!)} working hours: ${timeLabel(selectedDayHours.opens_at)} – ${timeLabel(selectedDayHours.closes_at)}.`
                    : `This professional has marked ${weekdayName(selectedDay!)} as unavailable.`
                  : scheduleConfigured
                    ? `No working hours have been published for ${weekdayName(selectedDay!)}. Choose another day or confirm availability with the professional.`
                    : "The professional has not published weekly hours. Your request will be checked and accepted by the professional."}
              </span>
            </div>
          )}

          {scheduleConfigured && (
            <div className="fix-booking-hours">
              {hours.map((item) => (
                <span key={item.weekday}>
                  {weekdayName(item.weekday).slice(0, 3)} ·{" "}
                  {item.is_available
                    ? `${timeLabel(item.opens_at)}–${timeLabel(item.closes_at)}`
                    : "Closed"}
                </span>
              ))}
            </div>
          )}
        </section>

        <section className="fix-booking-card">
          <h2 className="fix-booking-title">
            <MapPin size={19} />
            Work location and details
          </h2>

          <div className="fix-booking-form">
            <label>
              Full service address
              <input
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                placeholder="House number, street, area, city and state"
                maxLength={180}
                required
              />
            </label>

            <label>
              Describe the job
              <textarea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Explain the problem, work required, materials or special instructions..."
                maxLength={3000}
                required
              />
            </label>
          </div>
        </section>

        <section className="fix-booking-card">
          <h2 className="fix-booking-title">
            <Wallet size={19} />
            Booking estimate
          </h2>

          <div className="fix-booking-total">
            <div>
              <small>
                {service.price_type === "quote"
                  ? "Professional will send a quote"
                  : service.price_type === "hourly"
                    ? `${money(Number(service.price))} × ${duration} hours`
                    : "Fixed service price"}
              </small>
              <strong>
                {estimatedTotal == null
                  ? "Quote required"
                  : money(estimatedTotal)}
              </strong>
            </div>
            <ShieldCheck size={25} />
          </div>

          <div className="fix-booking-info">
            <CheckCircle2 size={17} />
            <span>
              This is a booking request, not an immediate payment. The
              professional must accept the job and confirm the price first.
              You will then pay from your AFRINET Wallet, with funds held in
              escrow until you confirm the work is complete.
            </span>
          </div>

          {error && (
            <div className="fix-booking-error" role="alert">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="fix-booking-submit"
            disabled={busy}
          >
            {busy ? "Sending booking request..." : "Send booking request"}
          </button>

          <p className="fix-booking-disclaimer">
            No external checkout. Payment will be requested inside AFRINET
            after the professional accepts your booking.
          </p>
        </section>
      </form>
    </main>
  );
}
