import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  MapPin,
  MessageCircle,
  PackageCheck,
  RefreshCw,
  ShieldAlert,
  Star,
  Truck,
  Wallet,
  XCircle,
  BriefcaseBusiness,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import {
  createFixDispute,
  createFixQuote,
  createFixReview,
  getFixQuotes,
  getMyBookings,
  getProviderBookings,
  payFixBooking,
  respondToFixQuote,
  updateBookingStatus,
} from "../lib/marketplace";
import { getOrCreateConversation } from "../lib/social";

import type {
  FixBooking,
  FixQuote,
} from "../types/marketplace";

type Tab = "customer" | "professional";

const statusLabels: Record<FixBooking["status"], string> = {
  pending: "Awaiting response",
  accepted: "Accepted",
  rejected: "Declined",
  cancelled: "Cancelled",
  in_progress: "Work in progress",
  awaiting_confirmation: "Confirm completion",
  completed: "Completed",
};

function money(value: number) {
  return `₦${Number(value || 0).toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatDate(value?: string | null) {
  if (!value) return "To be confirmed";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "To be confirmed";

  return date.toLocaleString("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function countdown(value?: string | null, now = Date.now()) {
  if (!value) return "";

  const remaining = new Date(value).getTime() - now;

  if (!Number.isFinite(remaining)) return "";
  if (remaining <= 0) return "Scheduled time has arrived";

  const days = Math.floor(remaining / 86_400_000);
  const hours = Math.floor((remaining % 86_400_000) / 3_600_000);
  const minutes = Math.floor((remaining % 3_600_000) / 60_000);

  return [
    days ? `${days}d` : "",
    `${hours}h`,
    `${minutes}m`,
  ]
    .filter(Boolean)
    .join(" ");
}

function statusClass(status: FixBooking["status"]) {
  if (status === "completed") return "good";
  if (status === "rejected" || status === "cancelled") return "bad";
  if (status === "in_progress" || status === "awaiting_confirmation") {
    return "active";
  }
  return "pending";
}

export default function BookingsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [tab, setTab] = useState<Tab>("customer");

  const [customerBookings, setCustomerBookings] = useState<FixBooking[]>([]);
  const [professionalBookings, setProfessionalBookings] = useState<FixBooking[]>([]);

  const [quotes, setQuotes] = useState<Record<string, FixQuote[]>>({});

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [now, setNow] = useState(Date.now());

  const loadBookings = useCallback(async (showRefresh = false) => {
    if (showRefresh) setRefreshing(true);
    else setLoading(true);

    setError("");

    try {
      const [customerResult, professionalResult] = await Promise.all([
        getMyBookings(),
        getProviderBookings(),
      ]);

      setCustomerBookings(customerResult);
      setProfessionalBookings(professionalResult);

      const allBookings = [
        ...customerResult,
        ...professionalResult,
      ];

      const uniqueIds = [
        ...new Set(allBookings.map((booking) => booking.id)),
      ];

      const quoteResults = await Promise.all(
        uniqueIds.map(async (bookingId) => {
          try {
            return [bookingId, await getFixQuotes(bookingId)] as const;
          } catch {
            return [bookingId, []] as const;
          }
        })
      );

      setQuotes(Object.fromEntries(quoteResults));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load your bookings."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadBookings();

    const timer = window.setInterval(() => setNow(Date.now()), 30_000);

    return () => window.clearInterval(timer);
  }, [loadBookings]);

  const bookings = tab === "customer"
    ? customerBookings
    : professionalBookings;

  const activeCount = useMemo(
    () =>
      bookings.filter((booking) =>
        ["pending", "accepted", "in_progress", "awaiting_confirmation"].includes(
          booking.status
        )
      ).length,
    [bookings]
  );

  async function runAction(
    bookingId: string,
    action: () => Promise<unknown>,
    successMessage: string
  ) {
    if (busyId) return;

    setBusyId(bookingId);
    setError("");
    setNotice("");

    try {
      await action();
      setNotice(successMessage);
      await loadBookings(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "This action could not be completed."
      );
    } finally {
      setBusyId("");
    }
  }

  async function openChat(booking: FixBooking) {
    const otherUserId =
      tab === "customer"
        ? booking.provider_id
        : booking.customer_id;

    if (!user || !otherUserId) {
      setError("Please sign in to open this conversation.");
      return;
    }

    await runAction(
      booking.id,
      async () => {
        const conversation = await getOrCreateConversation(
          otherUserId,
          "fix_booking",
          booking.id
        );

        navigate(`/messages/${conversation.id}`);
      },
      "Opening booking chat..."
    );
  }

  async function payForBooking(booking: FixBooking) {
    await runAction(
      booking.id,
      () => payFixBooking(booking.id),
      "Wallet payment successful. Your booking is now funded in escrow."
    );
  }

  async function sendProfessionalQuote(booking: FixBooking) {
    const amountText = window.prompt(
      "Enter your total service quote in naira:"
    );

    if (amountText === null) return;

    const amount = Number(amountText.replace(/,/g, "").trim());

    if (!Number.isFinite(amount) || amount <= 0) {
      setError("Enter a valid quote amount.");
      return;
    }

    const message = window.prompt(
      "Add a short explanation of the quote:",
      "This is my price for the requested work."
    );

    if (message === null) return;

    await runAction(
      booking.id,
      () =>
        createFixQuote({
          booking_id: booking.id,
          customer_id: booking.customer_id,
          amount,
          message,
        }),
      "Your quote has been sent to the customer."
    );
  }

  async function respondQuote(
    quote: FixQuote,
    response: "accepted" | "rejected"
  ) {
    await runAction(
      quote.booking_id,
      () => respondToFixQuote(quote.id, response),
      response === "accepted"
        ? "Quote accepted. You can now pay for the booking."
        : "Quote declined."
    );
  }

  async function leaveReview(booking: FixBooking) {
    const ratingText = window.prompt(
      "Give this experience a rating from 1 to 5 stars:"
    );

    if (ratingText === null) return;

    const rating = Number(ratingText);

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      setError("Enter a whole-number rating from 1 to 5.");
      return;
    }

    const comment = window.prompt(
      "Write a short review (optional):",
      ""
    );

    if (comment === null) return;

    await runAction(
      booking.id,
      () =>
        createFixReview({
          booking_id: booking.id,
          rating,
          comment,
        }),
      "Your review has been submitted."
    );
  }

  async function openDispute(booking: FixBooking) {
    const reason = window.prompt(
      "What is the issue with this booking?"
    );

    if (reason === null) return;

    const details = window.prompt(
      "Explain what happened. Include any relevant details:"
    );

    if (details === null) return;

    const againstUserId =
      tab === "customer"
        ? booking.provider_id
        : booking.customer_id;

    await runAction(
      booking.id,
      () =>
        createFixDispute({
          booking_id: booking.id,
          against_user_id: againstUserId,
          reason,
          details,
        }),
      "Your dispute has been submitted for AFRINET review."
    );
  }

  function confirmDelivery(booking: FixBooking) {
    const confirmed = window.confirm(
      "Confirm that the professional has completed the agreed work? Only confirm if you are satisfied that the service has been delivered."
    );

    if (!confirmed) return;

    void runAction(
      booking.id,
      () => updateBookingStatus(booking.id, "completed"),
      "Completion confirmed. The escrow release process has been triggered."
    );
  }

  function cancelBooking(booking: FixBooking) {
    const confirmed = window.confirm(
      "Cancel this booking request? Paid bookings cannot be cancelled through this action."
    );

    if (!confirmed) return;

    void runAction(
      booking.id,
      () => updateBookingStatus(booking.id, "cancelled"),
      "Booking cancelled."
    );
  }

  function renderQuoteActions(booking: FixBooking) {
    const bookingQuotes = quotes[booking.id] ?? [];

    const pendingQuotes = bookingQuotes.filter(
      (quote) => quote.status === "pending"
    );

    if (tab === "customer" && pendingQuotes.length > 0) {
      return (
        <div className="fix-booking-quote-list">
          {pendingQuotes.map((quote) => (
            <div className="fix-booking-quote" key={quote.id}>
              <div>
                <small>Professional's quote</small>
                <strong>{money(Number(quote.amount))}</strong>
                <p>{quote.message}</p>
              </div>

              <div className="fix-booking-quote-actions">
                <button
                  type="button"
                  disabled={busyId === booking.id}
                  onClick={() => void respondQuote(quote, "accepted")}
                >
                  Accept quote
                </button>
                <button
                  type="button"
                  className="subtle"
                  disabled={busyId === booking.id}
                  onClick={() => void respondQuote(quote, "rejected")}
                >
                  Decline
                </button>
              </div>
            </div>
          ))}
        </div>
      );
    }

    if (
      tab === "professional" &&
      booking.status === "pending" &&
      booking.service?.price_type === "quote"
    ) {
      return (
        <button
          type="button"
          className="fix-booking-action secondary"
          disabled={busyId === booking.id}
          onClick={() => void sendProfessionalQuote(booking)}
        >
          <Wallet size={16} />
          Send service quote
        </button>
      );
    }

    return null;
  }

  function renderBooking(booking: FixBooking) {
    const isCustomer = tab === "customer";
    const isBusy = busyId === booking.id;

    const startCountdown = countdown(
      booking.scheduled_at,
      now
    );

    const endCountdown = countdown(
      booking.scheduled_end_at,
      now
    );

    const scheduledDate = booking.scheduled_at
      ? formatDate(booking.scheduled_at)
      : `${booking.scheduled_date} · ${booking.scheduled_time}`;

    const isPaid = booking.payment_status === "paid";

    return (
      <article className="fix-booking-item" key={booking.id}>
        <div className="fix-booking-item-top">
          <div>
            <span className="fix-booking-category">
              {booking.service?.category || "NAIJAFIX SERVICE"}
            </span>
            <h3>{booking.service?.title || "Service booking"}</h3>
            <small>
              Booking #{booking.id.slice(0, 8).toUpperCase()}
            </small>
          </div>

          <span className={`fix-booking-status ${statusClass(booking.status)}`}>
            {statusLabels[booking.status]}
          </span>
        </div>

        <div className="fix-booking-person">
          <div className="fix-booking-person-avatar">
            {isCustomer ? "P" : "C"}
          </div>
          <div>
            <small>{isCustomer ? "Professional" : "Customer"}</small>
            <strong>
              {isCustomer
                ? booking.service?.provider_name || "AFRINET professional"
                : booking.customer_name || "AFRINET customer"}
            </strong>
          </div>
          <span className={`fix-booking-payment ${isPaid ? "paid" : ""}`}>
            {isPaid ? "Paid" : "Unpaid"}
          </span>
        </div>

        <div className="fix-booking-details">
          <div>
            <CalendarDays size={15} />
            <span>{scheduledDate}</span>
          </div>

          <div>
            <Clock3 size={15} />
            <span>{booking.duration_hours} work hour(s)</span>
          </div>

          <div>
            <MapPin size={15} />
            <span>{booking.location}</span>
          </div>
        </div>

        {booking.description && (
          <p className="fix-booking-description">
            {booking.description}
          </p>
        )}

        {(booking.status === "accepted" ||
          booking.status === "in_progress") &&
          booking.scheduled_at && (
            <div className="fix-booking-timer">
              <Clock3 size={17} />
              <div>
                <small>
                  {booking.status === "in_progress"
                    ? "Expected work finish"
                    : "Time until appointment"}
                </small>
                <strong>
                  {booking.status === "in_progress"
                    ? endCountdown || "Scheduled end time"
                    : startCountdown || "Appointment time"}
                </strong>
              </div>
            </div>
          )}

        {booking.agreed_price != null && (
          <div className="fix-booking-price-row">
            <span>Agreed service price</span>
            <strong>{money(Number(booking.agreed_price))}</strong>
          </div>
        )}

        {renderQuoteActions(booking)}

        <div className="fix-booking-actions">
          <button
            type="button"
            className="fix-booking-action secondary"
            disabled={isBusy}
            onClick={() => void openChat(booking)}
          >
            <MessageCircle size={16} />
            Chat
          </button>

          {isCustomer && booking.status === "accepted" && !isPaid && (
            <button
              type="button"
              className="fix-booking-action"
              disabled={isBusy}
              onClick={() => void payForBooking(booking)}
            >
              <Wallet size={16} />
              Pay with AFRINET Wallet
            </button>
          )}

          {!isCustomer &&
            booking.status === "pending" &&
            booking.service?.price_type !== "quote" && (
              <>
                <button
                  type="button"
                  className="fix-booking-action"
                  disabled={isBusy}
                  onClick={() =>
                    void runAction(
                      booking.id,
                      () => updateBookingStatus(booking.id, "accepted"),
                      "Booking accepted. Await customer wallet payment."
                    )
                  }
                >
                  <CheckCircle2 size={16} />
                  Accept job
                </button>

                <button
                  type="button"
                  className="fix-booking-action danger"
                  disabled={isBusy}
                  onClick={() =>
                    void runAction(
                      booking.id,
                      () => updateBookingStatus(booking.id, "rejected"),
                      "Booking request declined."
                    )
                  }
                >
                  <XCircle size={16} />
                  Decline
                </button>
              </>
            )}

          {!isCustomer &&
            booking.status === "accepted" &&
            isPaid && (
              <button
                type="button"
                className="fix-booking-action"
                disabled={isBusy}
                onClick={() =>
                  void runAction(
                    booking.id,
                    () => updateBookingStatus(booking.id, "in_progress"),
                    "Work started. The customer can follow the booking."
                  )
                }
              >
                <BriefcaseBusiness size={16} />
                Start work
              </button>
            )}

          {!isCustomer &&
            booking.status === "in_progress" && (
              <button
                type="button"
                className="fix-booking-action"
                disabled={isBusy}
                onClick={() =>
                  void runAction(
                    booking.id,
                    () =>
                      updateBookingStatus(
                        booking.id,
                        "awaiting_confirmation"
                      ),
                    "Completion submitted. Waiting for customer confirmation."
                  )
                }
              >
                <PackageCheck size={16} />
                Submit completed work
              </button>
            )}

          {isCustomer &&
            booking.status === "awaiting_confirmation" &&
            isPaid && (
              <button
                type="button"
                className="fix-booking-action"
                disabled={isBusy}
                onClick={() => confirmDelivery(booking)}
              >
                <CheckCircle2 size={16} />
                Confirm work completed
              </button>
            )}

          {isCustomer &&
            ["pending", "accepted"].includes(booking.status) &&
            !isPaid && (
              <button
                type="button"
                className="fix-booking-action danger"
                disabled={isBusy}
                onClick={() => cancelBooking(booking)}
              >
                <XCircle size={16} />
                Cancel request
              </button>
            )}

          {booking.status === "completed" && (
            <button
              type="button"
              className="fix-booking-action secondary"
              disabled={isBusy}
              onClick={() => void leaveReview(booking)}
            >
              <Star size={16} />
              Leave rating
            </button>
          )}

          {isPaid &&
            !["completed", "cancelled", "rejected"].includes(booking.status) && (
              <button
                type="button"
                className="fix-booking-action danger"
                disabled={isBusy}
                onClick={() => void openDispute(booking)}
              >
                <ShieldAlert size={16} />
                Report issue
              </button>
            )}
        </div>

        {isBusy && (
          <p className="fix-booking-working">Updating booking...</p>
        )}
      </article>
    );
  }

  return (
    <main className="fix-bookings-page">
      <style>{`
        .fix-bookings-page {
          max-width: 900px;
          margin: 0 auto;
          padding-bottom: 110px;
          color: #f8f5ff;
        }
        .fix-bookings-heading {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 12px;
          flex-wrap: wrap;
        }
        .fix-bookings-heading h1 {
          margin: 5px 0;
          font-size: clamp(25px,6vw,34px);
          font-weight: 950;
          letter-spacing: -.8px;
        }
        .fix-bookings-heading p {
          margin: 0;
          color: #b8adc7;
          font-size: 12px;
          line-height: 1.6;
        }
        .fix-bookings-refresh {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          border: 1px solid #63477f;
          border-radius: 11px;
          padding: 9px 12px;
          background: #21172f;
          color: #e9dcf7;
          font-size: 11px;
          font-weight: 850;
        }
        .fix-bookings-tabs {
          display: grid;
          grid-template-columns: repeat(2,minmax(0,1fr));
          gap: 8px;
          padding: 6px;
          margin: 20px 0;
          border: 1px solid #503765;
          border-radius: 15px;
          background: #110c19;
        }
        .fix-bookings-tab {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 8px;
          min-height: 43px;
          border: 0;
          border-radius: 11px;
          background: transparent;
          color: #aa9bb9;
          font-size: 12px;
          font-weight: 900;
        }
        .fix-bookings-tab.selected {
          background: linear-gradient(100deg,#4c2d69,#322044);
          color: #fff;
          box-shadow: inset 0 0 0 1px #a17ac4;
        }
        .fix-bookings-tab em {
          min-width: 20px;
          padding: 3px 6px;
          border-radius: 999px;
          background: #a3e635;
          color: #17210a;
          font-size: 10px;
          font-style: normal;
        }
        .fix-booking-item {
          margin-bottom: 13px;
          padding: 16px;
          border: 1px solid #72519b66;
          border-radius: 18px;
          background: linear-gradient(145deg,#1c1429,#110c19);
          box-shadow: 0 12px 35px #0002;
        }
        .fix-booking-item-top {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 12px;
        }
        .fix-booking-category {
          color: #b99be8;
          font-size: 9px;
          font-weight: 900;
          letter-spacing: .7px;
          text-transform: uppercase;
        }
        .fix-booking-item-top h3 {
          margin: 5px 0;
          font-size: 15px;
          font-weight: 900;
        }
        .fix-booking-item-top small {
          color: #92839f;
          font-size: 9px;
        }
        .fix-booking-status {
          padding: 7px 9px;
          border-radius: 999px;
          font-size: 9px;
          font-weight: 900;
          white-space: nowrap;
        }
        .fix-booking-status.pending {
          background: #3a2c19;
          color: #ffd78a;
        }
        .fix-booking-status.active {
          background: #243c30;
          color: #bdf28e;
        }
        .fix-booking-status.good {
          background: #1d3828;
          color: #bdf28e;
        }
        .fix-booking-status.bad {
          background: #3a1d2b;
          color: #ffb4c7;
        }
        .fix-booking-person {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 12px 0;
          margin-top: 9px;
          border-top: 1px solid #463353;
          border-bottom: 1px solid #463353;
        }
        .fix-booking-person-avatar {
          width: 35px;
          height: 35px;
          display: grid;
          place-items: center;
          border-radius: 12px;
          background: #38264c;
          color: #d6b7ff;
          font-size: 12px;
          font-weight: 950;
        }
        .fix-booking-person small {
          display: block;
          margin-bottom: 3px;
          color: #a99ab9;
          font-size: 9px;
        }
        .fix-booking-person strong {
          color: #f3eaff;
          font-size: 11px;
        }
        .fix-booking-payment {
          margin-left: auto;
          color: #ffd78a;
          font-size: 10px;
          font-weight: 900;
          text-transform: uppercase;
        }
        .fix-booking-payment.paid {
          color: #bdf28e;
        }
        .fix-booking-details {
          display: grid;
          gap: 9px;
          padding: 13px 0 5px;
        }
        .fix-booking-details div {
          display: flex;
          align-items: flex-start;
          gap: 9px;
          color: #c9bdd8;
          font-size: 11px;
          line-height: 1.45;
        }
        .fix-booking-details svg {
          flex: 0 0 auto;
          color: #b99be8;
        }
        .fix-booking-description {
          margin: 8px 0;
          padding: 10px 11px;
          border-radius: 11px;
          background: #21172f;
          color: #cbbfda;
          font-size: 11px;
          line-height: 1.55;
          white-space: pre-wrap;
        }
        .fix-booking-timer {
          display: flex;
          align-items: center;
          gap: 10px;
          margin: 10px 0;
          padding: 12px;
          border-radius: 12px;
          background: #1c2a1b;
        }
        .fix-booking-timer svg {
          color: #c4f66a;
        }
        .fix-booking-timer small {
          display: block;
          margin-bottom: 4px;
          color: #bfd2b0;
          font-size: 9px;
        }
        .fix-booking-timer strong {
          color: #e1ffc2;
          font-size: 14px;
          font-weight: 950;
        }
        .fix-booking-price-row {
          display: flex;
          justify-content: space-between;
          gap: 10px;
          padding: 12px 0;
          border-top: 1px solid #463353;
          color: #c9bdd8;
          font-size: 11px;
        }
        .fix-booking-price-row strong {
          color: #c4f66a;
          font-size: 15px;
        }
        .fix-booking-quote-list {
          display: grid;
          gap: 9px;
          margin: 12px 0;
        }
        .fix-booking-quote {
          padding: 12px;
          border: 1px solid #73539b;
          border-radius: 13px;
          background: #21172f;
        }
        .fix-booking-quote small {
          display: block;
          color: #b99be8;
          font-size: 9px;
          font-weight: 900;
          text-transform: uppercase;
        }
        .fix-booking-quote strong {
          display: block;
          margin: 5px 0;
          color: #c4f66a;
          font-size: 19px;
        }
        .fix-booking-quote p {
          margin: 4px 0 10px;
          color: #d1c4df;
          font-size: 11px;
          line-height: 1.5;
        }
        .fix-booking-quote-actions {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }
        .fix-booking-quote-actions button {
          border: 0;
          border-radius: 9px;
          padding: 9px 11px;
          background: #a3e635;
          color: #17210a;
          font-size: 10px;
          font-weight: 950;
        }
        .fix-booking-quote-actions button.subtle {
          border: 1px solid #72519b;
          background: #302044;
          color: #f3eaff;
        }
        .fix-booking-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-top: 12px;
        }
        .fix-booking-action {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          min-height: 39px;
          border: 0;
          border-radius: 11px;
          padding: 9px 12px;
          background: linear-gradient(100deg,#a3e635,#d0ff83);
          color: #17210a;
          font-size: 10px;
          font-weight: 950;
        }
        .fix-booking-action.secondary {
          border: 1px solid #76549e;
          background: #302044;
          color: #f3eaff;
        }
        .fix-booking-action.danger {
          border: 1px solid #8a405b;
          background: #3a1d2b;
          color: #ffc5d4;
        }
        .fix-booking-action:disabled,
        .fix-booking-quote-actions button:disabled {
          opacity: .55;
          cursor: not-allowed;
        }
        .fix-booking-working {
          color: #b99be8;
          font-size: 10px;
          margin: 9px 0 0;
        }
        .fix-bookings-alert {
          margin: 12px 0;
          padding: 12px 14px;
          border-radius: 12px;
          font-size: 11px;
          line-height: 1.5;
        }
        .fix-bookings-alert.error {
          border: 1px solid #a94e6d;
          background: #351523;
          color: #ffdce7;
        }
        .fix-bookings-alert.success {
          border: 1px solid #668d42;
          background: #192719;
          color: #d8f3bd;
        }
        .fix-bookings-empty {
          padding: 35px 18px;
          border: 1px dashed #62487d;
          border-radius: 18px;
          text-align: center;
          background: #171020;
        }
        .fix-bookings-empty svg {
          color: #b99be8;
        }
        .fix-bookings-empty h3 {
          margin: 10px 0 5px;
          font-size: 15px;
        }
        .fix-bookings-empty p {
          color: #a99ab9;
          font-size: 11px;
          line-height: 1.55;
        }
        .fix-bookings-empty a {
          display: inline-block;
          margin-top: 10px;
          color: #c4f66a;
          font-size: 11px;
          font-weight: 900;
        }
        .fix-bookings-loading {
          padding: 35px;
          color: #b99be8;
          text-align: center;
          font-size: 12px;
        }
        @media(max-width:440px) {
          .fix-booking-item { padding: 13px; }
          .fix-booking-item-top { flex-direction: column; }
          .fix-booking-actions .fix-booking-action { flex: 1 1 45%; }
        }
      `}</style>

      <div className="fix-bookings-heading">
        <div>
          <span className="section-kicker">NAIJAFIX WORKSPACE</span>
          <h1>Bookings & jobs</h1>
          <p>
            Manage appointments, job requests, wallet payments and completed
            work.
          </p>
        </div>

        <button
          type="button"
          className="fix-bookings-refresh"
          onClick={() => void loadBookings(true)}
          disabled={refreshing}
        >
          <RefreshCw size={15} />
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      <div className="fix-bookings-tabs">
        <button
          type="button"
          className={`fix-bookings-tab ${tab === "customer" ? "selected" : ""}`}
          onClick={() => setTab("customer")}
        >
          <CalendarDays size={16} />
          My bookings
          {customerBookings.length > 0 && (
            <em>{customerBookings.length}</em>
          )}
        </button>

        <button
          type="button"
          className={`fix-bookings-tab ${tab === "professional" ? "selected" : ""}`}
          onClick={() => setTab("professional")}
        >
          <BriefcaseBusiness size={16} />
          Job requests
          {professionalBookings.length > 0 && (
            <em>{professionalBookings.length}</em>
          )}
        </button>
      </div>

      {activeCount > 0 && (
        <p className="fix-booking-category">
          {activeCount} active {tab === "customer" ? "booking(s)" : "job(s)"}
        </p>
      )}

      {error && (
        <div className="fix-bookings-alert error" role="alert">
          {error}
        </div>
      )}

      {notice && (
        <div className="fix-bookings-alert success" role="status">
          {notice}
        </div>
      )}

      {loading ? (
        <div className="fix-bookings-loading">
          Loading your bookings...
        </div>
      ) : bookings.length === 0 ? (
        <div className="fix-bookings-empty">
          {tab === "customer" ? (
            <>
              <CalendarDays size={32} />
              <h3>No service bookings yet</h3>
              <p>
                When you request a professional, your booking and appointment
                details will appear here.
              </p>
              <a href="/naijafix">Explore NaijaFix services</a>
            </>
          ) : (
            <>
              <BriefcaseBusiness size={32} />
              <h3>No job requests yet</h3>
              <p>
                Customer requests for your approved services will appear here.
              </p>
              <a href="/professional/services">Manage your services</a>
            </>
          )}
        </div>
      ) : (
        <div className="fix-booking-list">
          {bookings.map(renderBooking)}
        </div>
      )}
    </main>
  );
}
