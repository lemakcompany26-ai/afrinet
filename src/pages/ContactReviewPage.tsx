import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Contact,
  UserPlus,
  ClipboardList,
  CheckCircle2,
  Clock3,
} from "lucide-react";
import { Link } from "react-router-dom";

import {
  getMyContactSubmissions,
  submitContactForReview,
  type ContactReview,
} from "../lib/contactReviews";

import { useAuth } from "../context/AuthContext";

type DeviceContact = {
  name?: string[];
  tel?: string[];
  email?: string[];
};

type ContactPickerNavigator = Navigator & {
  contacts?: {
    select(
      properties: string[],
      options?: { multiple?: boolean }
    ): Promise<DeviceContact[]>;
    getProperties(): Promise<string[]>;
  };
};

export default function ContactReviewPage() {
  const { user } = useAuth();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [relationship, setRelationship] = useState("Other");
  const [note, setNote] = useState("");
  const [consent, setConsent] = useState(false);

  const [items, setItems] = useState<ContactReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selecting, setSelecting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadSubmissions() {
    try {
      const result = await getMyContactSubmissions();
      setItems(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load your submissions."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (user) void loadSubmissions();
  }, [user]);

  async function selectDeviceContact() {
    setError("");
    setSuccess("");

    const picker = navigator as ContactPickerNavigator;

    if (!picker.contacts?.select) {
      setError(
        "Contact selection is not supported by this browser. Please enter the contact manually."
      );
      return;
    }

    try {
      setSelecting(true);

      const available = await picker.contacts.getProperties();

      const properties = ["name"];

      if (available.includes("tel")) properties.push("tel");
      if (available.includes("email")) properties.push("email");

      const selected = await picker.contacts.select(
        properties,
        { multiple: false }
      );

      const contact = selected[0];

      if (!contact) return;

      setName(contact.name?.[0] || "");
      setPhone(contact.tel?.[0] || "");
      setEmail(contact.email?.[0] || "");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not select that contact."
      );
    } finally {
      setSelecting(false);
    }
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!consent) {
      setError(
        "Confirm that you have permission to submit this person's contact details."
      );
      return;
    }

    try {
      setSaving(true);

      await submitContactForReview({
        contact_name: name,
        phone,
        email,
        relationship,
        note,
      });

      setName("");
      setPhone("");
      setEmail("");
      setNote("");
      setConsent(false);

      setSuccess("Contact submitted successfully for review.");

      await loadSubmissions();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not submit this contact."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="dashboard-page">
      <Link to="/account" className="action-link">
        <ArrowLeft size={16} /> Back to account
      </Link>

      <section className="dashboard-welcome">
        <div>
          <span className="section-kicker">AFRINET CONTACTS</span>
          <h1>Add a contact for review.</h1>
          <p>
            Select a contact from a supported device or enter their details
            manually. You control what gets submitted.
          </p>
        </div>
        <div className="welcome-symbol">
          <Contact size={34} />
        </div>
      </section>

      <section className="dashboard-section">
        <div className="section-heading">
          <div>
            <span className="section-kicker">NEW SUBMISSION</span>
            <h2>Contact details</h2>
          </div>
        </div>

        <form className="auth-card" onSubmit={handleSubmit}>
          <button
            type="button"
            className="button button-secondary"
            onClick={selectDeviceContact}
            disabled={selecting}
          >
            <Contact size={18} />
            {selecting ? "Opening contacts..." : "Select from my contacts"}
          </button>

          <p className="auth-description">
            Your browser may not support contact selection. Manual entry
            is available below.
          </p>

          <label className="form-label">Contact full name</label>
          <input
            className="form-input"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Enter full name"
            required
            maxLength={100}
          />

          <label className="form-label">Phone number</label>
          <input
            className="form-input"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            placeholder="+234..."
            type="tel"
            maxLength={32}
          />

          <label className="form-label">Email address</label>
          <input
            className="form-input"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="contact@example.com"
            type="email"
            maxLength={254}
          />

          <label className="form-label">Relationship</label>
          <select
            className="form-input"
            value={relationship}
            onChange={(event) => setRelationship(event.target.value)}
          >
            <option>Other</option>
            <option>Customer</option>
            <option>Professional</option>
            <option>Seller</option>
            <option>Business partner</option>
            <option>Friend</option>
            <option>Family</option>
          </select>

          <label className="form-label">Reason for submission</label>
          <textarea
            className="form-input"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Add a short explanation for the review team..."
            rows={4}
            maxLength={1000}
          />

          <label className="form-checkbox">
            <input
              type="checkbox"
              checked={consent}
              onChange={(event) => setConsent(event.target.checked)}
            />
            <span>
              I have permission to submit these contact details for AFRINET
              review.
            </span>
          </label>

          {error && <p className="form-error">{error}</p>}
          {success && <p className="form-success">{success}</p>}

          <button
            type="submit"
            className="button button-primary"
            disabled={saving}
          >
            <UserPlus size={18} />
            {saving ? "Submitting..." : "Submit contact for review"}
          </button>
        </form>
      </section>

      <section className="dashboard-section">
        <div className="section-heading">
          <div>
            <span className="section-kicker">YOUR SUBMISSIONS</span>
            <h2>Review history</h2>
          </div>
        </div>

        {loading ? (
          <p>Loading submissions...</p>
        ) : items.length === 0 ? (
          <p className="auth-description">
            You have not submitted any contacts yet.
          </p>
        ) : (
          <div className="dashboard-action-grid">
            {items.map((item) => (
              <article className="dashboard-action-card" key={item.id}>
                <div className="action-link">
                  <ClipboardList size={18} />
                  <strong>{item.contact_name}</strong>
                </div>

                <p>{item.phone || item.email}</p>

                <span className="action-link">
                  {item.review_status === "approved" ? (
                    <CheckCircle2 size={16} />
                  ) : (
                    <Clock3 size={16} />
                  )}
                  {item.review_status.toUpperCase()}
                </span>

                {item.review_note && <p>{item.review_note}</p>}
                <small>
                  {new Date(item.created_at).toLocaleString()}
                </small>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
