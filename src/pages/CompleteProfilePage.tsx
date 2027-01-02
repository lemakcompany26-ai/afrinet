import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import {
  UserRound,
  BriefcaseBusiness,
  Store,
  MapPin,
  ArrowRight,
  ShieldCheck,
  Layers3,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import type { AccountRole } from "../types/auth";
import {
  getAccountTypeForRole,
  saveRoleAccountSetup,
  type RoleAccountAnswers,
} from "../lib/roleAccounts";
import { readableAuthError } from "../lib/authErrors";
import {
  validateFullName,
  validateUsername,
  normalizeUsername,
} from "../lib/validators";

const roleOptions = [
  {
    value: "customer" as AccountRole,
    title: "Customer",
    description: "Shop products and hire professionals.",
    Icon: UserRound,
    color: "violet",
  },
  {
    value: "professional" as AccountRole,
    title: "Professional",
    description: "Offer services and receive bookings.",
    Icon: BriefcaseBusiness,
    color: "blue",
  },
  {
    value: "seller" as AccountRole,
    title: "Seller",
    description: "Open a store and sell products.",
    Icon: Store,
    color: "orange",
  },
  {
    value: "both" as AccountRole,
    title: "Both",
    description: "Offer services and sell products.",
    Icon: Layers3,
    color: "green",
  },
];

export default function CompleteProfilePage() {
  const { user, profile, updateProfile, refreshProfile } = useAuth();
  const navigate = useNavigate();

  const metadataRole = user?.user_metadata?.account_role;

  const initialRole: AccountRole =
    metadataRole === "professional" ||
    metadataRole === "seller" ||
    metadataRole === "both"
      ? metadataRole
      : profile?.account_role ?? "customer";

  const [role, setRole] = useState<AccountRole>(initialRole);
  const [fullName, setFullName] = useState(
    profile?.full_name ?? user?.user_metadata?.full_name ?? ""
  );
  const [username, setUsername] = useState(
    profile?.username ?? user?.user_metadata?.username ?? ""
  );
  const [phone, setPhone] = useState(profile?.phone ?? "");
  const [state, setState] = useState("");
  const [city, setCity] = useState("");

  const [profession, setProfession] = useState("");
  const [skills, setSkills] = useState("");
  const [experience, setExperience] = useState("");
  const [serviceArea, setServiceArea] = useState("");

  const [businessName, setBusinessName] = useState("");
  const [businessDescription, setBusinessDescription] = useState("");
  const [products, setProducts] = useState("");
  const [businessStatus, setBusinessStatus] = useState("");

  const [mainGoal, setMainGoal] = useState("");
  const [buyingInterests, setBuyingInterests] = useState("");
  const [contactPreference, setContactPreference] = useState(
    "AFRINET in-app messages"
  );

  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const validationError =
      validateFullName(fullName) || validateUsername(username);

    if (validationError) {
      setError(validationError);
      return;
    }

    if (!user) {
      setError("Your session has expired. Please sign in again.");
      return;
    }

    if (phone.trim() && phone.replace(/\D/g, "").length < 10) {
      setError("Enter a valid phone number.");
      return;
    }

    if (
      (role === "professional" || role === "both") &&
      !profession.trim()
    ) {
      setError("Please enter your profession.");
      return;
    }

    if (
      (role === "seller" || role === "both") &&
      !businessName.trim()
    ) {
      setError("Please enter your business or store name.");
      return;
    }

    setBusy(true);

    try {
      const answers: RoleAccountAnswers = {
        state: state.trim(),
        city: city.trim(),
        phone: phone.trim(),
        main_goal: mainGoal.trim(),
        buying_interests: buyingInterests.trim(),
        contact_preference: contactPreference,
      };

      if (role === "professional" || role === "both") {
        answers.profession = profession.trim();
        answers.skills_services = skills.trim();
        answers.service_description = skills.trim();
        answers.service_area = serviceArea.trim() || city.trim();
        answers.years_experience = experience
          ? Number(experience)
          : null;
      }

      if (role === "seller" || role === "both") {
        answers.business_name = businessName.trim();
        answers.business_description = businessDescription.trim();
        answers.products_to_sell = products.trim();
        answers.business_status = businessStatus;
      }

      await saveRoleAccountSetup(role, answers);

      await updateProfile({
        full_name: fullName.trim(),
        username: normalizeUsername(username),
        phone: phone.trim() || null,
        location: [city.trim(), state.trim()]
          .filter(Boolean)
          .join(", "),
        account_type: getAccountTypeForRole(role),
        account_role: role,
        profile_completed: true,
      });

      await refreshProfile();
      navigate("/account", { replace: true });
    } catch (err) {
      console.error("AFRINET account setup failed:", err);
      setError(
        readableAuthError(
          err instanceof Error
            ? err.message
            : "Unable to save your account."
        )
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page afrinet-complete-page">
      <section className="auth-card auth-card-wide afrinet-complete-card">
        <div className="auth-brand-mark">A</div>

        <span className="section-kicker">
          AFRINET ACCOUNT SETUP
        </span>

        <h1>Complete your profile</h1>

        <p className="auth-description">
          Add your information to personalise your AFRINET experience.
        </p>

        <form onSubmit={handleSubmit} className="auth-form">
          <section className="afrinet-complete-section">
            <div className="afrinet-complete-section-heading">
              <span className="afrinet-complete-section-icon">
                <Layers3 size={21} />
              </span>
              <div>
                <h2>Choose your account type</h2>
                <p>You can manage your account information later.</p>
              </div>
            </div>

            <div className="afrinet-role-grid">
              {roleOptions.map(({ value, title, description, Icon, color }) => (
                <button
                  type="button"
                  key={value}
                  aria-pressed={role === value}
                  disabled={busy}
                  onClick={() => setRole(value)}
                  className={`afrinet-role-card ${color} ${
                    role === value ? "selected" : ""
                  }`}
                >
                  <span className="afrinet-role-icon">
                    <Icon size={23} />
                  </span>
                  <strong className="afrinet-role-title">{title}</strong>
                  <small className="afrinet-role-description">
                    {description}
                  </small>
                  <span className="afrinet-role-selected">
                    {role === value ? "✓ Selected" : "Choose account"}
                  </span>
                </button>
              ))}
            </div>
          </section>

          <section className="afrinet-complete-section">
            <div className="afrinet-complete-section-heading">
              <span className="afrinet-complete-section-icon">
                <UserRound size={21} />
              </span>
              <div>
                <h2>Personal information</h2>
                <p>Your basic account details.</p>
              </div>
            </div>

            <label htmlFor="setup-name">Full name</label>
            <input
              id="setup-name"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              autoComplete="name"
              required
            />

            <label htmlFor="setup-username">Username</label>
            <input
              id="setup-username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              autoComplete="username"
              maxLength={24}
              required
            />

            <label htmlFor="setup-phone">Phone number</label>
            <input
              id="setup-phone"
              type="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="+234..."
            />

            <label htmlFor="setup-state">State</label>
            <input
              id="setup-state"
              value={state}
              onChange={(event) => setState(event.target.value)}
              placeholder="e.g. Oyo"
            />

            <label htmlFor="setup-city">City or town</label>
            <div className="auth-input-wrap">
              <MapPin size={17} />
              <input
                id="setup-city"
                value={city}
                onChange={(event) => setCity(event.target.value)}
                placeholder="e.g. Ibadan"
              />
            </div>
          </section>

          {role === "customer" && (
            <section className="afrinet-complete-section">
              <h2>Customer preferences</h2>

              <label htmlFor="customer-goal">
                What would you like to do on AFRINET?
              </label>
              <textarea
                id="customer-goal"
                rows={3}
                value={mainGoal}
                onChange={(event) => setMainGoal(event.target.value)}
                placeholder="Find professionals, buy products, book services..."
              />

              <label htmlFor="customer-interests">
                Products or services you are interested in
              </label>
              <textarea
                id="customer-interests"
                rows={3}
                value={buyingInterests}
                onChange={(event) =>
                  setBuyingInterests(event.target.value)
                }
                placeholder="Describe your interests"
              />
            </section>
          )}

          {(role === "professional" || role === "both") && (
            <section className="afrinet-complete-section">
              <div className="afrinet-complete-section-heading">
                <span className="afrinet-complete-section-icon blue">
                  <BriefcaseBusiness size={21} />
                </span>
                <div>
                  <h2>Professional details</h2>
                  <p>Introduce your professional activity.</p>
                </div>
              </div>

              <label htmlFor="profession">Profession or trade</label>
              <input
                id="profession"
                value={profession}
                onChange={(event) => setProfession(event.target.value)}
                placeholder="e.g. Electrician, mechanic, designer"
                required
              />

              <label htmlFor="skills">Skills and services offered</label>
              <textarea
                id="skills"
                rows={4}
                value={skills}
                onChange={(event) => setSkills(event.target.value)}
                placeholder="Describe your skills and services"
              />

              <label htmlFor="experience">Years of experience</label>
              <input
                id="experience"
                type="number"
                min="0"
                max="80"
                value={experience}
                onChange={(event) => setExperience(event.target.value)}
              />

              <label htmlFor="service-area">Service area</label>
              <input
                id="service-area"
                value={serviceArea}
                onChange={(event) => setServiceArea(event.target.value)}
                placeholder="Areas where you accept jobs"
              />
            </section>
          )}

          {(role === "seller" || role === "both") && (
            <section className="afrinet-complete-section">
              <div className="afrinet-complete-section-heading">
                <span className="afrinet-complete-section-icon orange">
                  <Store size={21} />
                </span>
                <div>
                  <h2>Store and business details</h2>
                  <p>Tell customers about your business.</p>
                </div>
              </div>

              <label htmlFor="business-name">Business or store name</label>
              <input
                id="business-name"
                value={businessName}
                onChange={(event) => setBusinessName(event.target.value)}
                placeholder="Your store name"
                required
              />

              <label htmlFor="business-description">
                Business description
              </label>
              <textarea
                id="business-description"
                rows={3}
                value={businessDescription}
                onChange={(event) =>
                  setBusinessDescription(event.target.value)
                }
                placeholder="Describe your business"
              />

              <label htmlFor="products">Products you sell</label>
              <textarea
                id="products"
                rows={3}
                value={products}
                onChange={(event) => setProducts(event.target.value)}
                placeholder="List your products or categories"
              />

              <label htmlFor="business-status">Business status</label>
              <div className="afrinet-select-wrap">
                <select
                  id="business-status"
                  value={businessStatus}
                  onChange={(event) =>
                    setBusinessStatus(event.target.value)
                  }
                >
                  <option value="">Select status</option>
                  <option value="operating">Currently operating</option>
                  <option value="starting">Starting a new business</option>
                  <option value="reseller">Reseller</option>
                  <option value="wholesaler">Wholesaler</option>
                </select>
              </div>
            </section>
          )}

          <section className="afrinet-complete-section">
            <h2>Contact preferences</h2>

            <label htmlFor="contact-preference">
              Preferred contact method
            </label>

            <div className="afrinet-select-wrap">
              <select
                id="contact-preference"
                value={contactPreference}
                onChange={(event) =>
                  setContactPreference(event.target.value)
                }
              >
                <option>AFRINET in-app messages</option>
                <option>Phone call</option>
                <option>Both in-app messages and phone</option>
              </select>
            </div>
          </section>

          <div className="afrinet-profile-privacy-note">
            <ShieldCheck size={19} />
            <span>
              Your profile information is managed through your AFRINET
              account. Identity verification is a separate process.
            </span>
          </div>

          {error && (
            <p className="auth-error" role="alert">{error}</p>
          )}

          <button className="auth-submit" type="submit" disabled={busy}>
            {busy ? (
              "Saving your account..."
            ) : (
              <>
                Save profile and continue
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>
      </section>
    </main>
  );
}
