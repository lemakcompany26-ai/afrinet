
import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import {
  UserRound,
  BriefcaseBusiness,
  Store,
  MapPin,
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

    if (role === "professional" && !profession.trim()) {
      setError("Please enter your profession.");
      return;
    }

    if (role === "seller" && !businessName.trim()) {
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
      });

      await refreshProfile();
      navigate("/account", { replace: true });
    } catch (err) {
      console.error("AFRINET account setup failed:", err);
      setError(
        readableAuthError(
          err instanceof Error ? err.message : "Unable to save your account."
        )
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card auth-card-wide">
        <div className="auth-brand-mark">A</div>

        <span className="section-kicker">AFRINET ACCOUNT SETUP</span>
        <h1>Set up your account</h1>
        <p className="auth-description">
          Your account information is saved separately according to your
          AFRINET account type.
        </p>

        <form onSubmit={handleSubmit} className="auth-form">
          <label>Account type</label>

          <div className="account-type-options">
            <button
              type="button"
              className={role === "customer" ? "account-type selected" : "account-type"}
              onClick={() => setRole("customer")}
            >
              <UserRound size={18} />
              Customer
            </button>

            <button
              type="button"
              className={role === "professional" ? "account-type selected" : "account-type"}
              onClick={() => setRole("professional")}
            >
              <BriefcaseBusiness size={18} />
              Professional
            </button>

            <button
              type="button"
              className={role === "seller" ? "account-type selected" : "account-type"}
              onClick={() => setRole("seller")}
            >
              <Store size={18} />
              Reseller
            </button>

            <button
              type="button"
              className={role === "both" ? "account-type selected" : "account-type"}
              onClick={() => setRole("both")}
            >
              <BriefcaseBusiness size={18} />
              Both
            </button>
          </div>

          <label htmlFor="setup-name">Full name</label>
          <input
            id="setup-name"
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            required
          />

          <label htmlFor="setup-username">Username</label>
          <input
            id="setup-username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            maxLength={24}
            required
          />

          <label htmlFor="setup-phone">Phone number</label>
          <input
            id="setup-phone"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            placeholder="Your contact number"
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

          {role === "customer" && (
            <>
              <div className="signup-divider" />
              <h2>Customer preferences</h2>

              <label htmlFor="customer-goal">What do you mainly want to do on AFRINET?</label>
              <textarea
                id="customer-goal"
                rows={3}
                value={mainGoal}
                onChange={(event) => setMainGoal(event.target.value)}
                placeholder="Find professionals, buy products, book services..."
              />

              <label htmlFor="customer-interests">Products or services you are interested in</label>
              <textarea
                id="customer-interests"
                rows={3}
                value={buyingInterests}
                onChange={(event) => setBuyingInterests(event.target.value)}
                placeholder="Describe your interests"
              />
            </>
          )}

          {(role === "professional" || role === "both") && (
            <>
              <div className="signup-divider" />
              <h2>Professional details</h2>

              <label htmlFor="profession">Profession or trade</label>
              <input
                id="profession"
                value={profession}
                onChange={(event) => setProfession(event.target.value)}
                placeholder="e.g. Electrician, mechanic, lawyer"
                required
              />

              <label htmlFor="skills">Skills and services offered</label>
              <textarea
                id="skills"
                rows={4}
                value={skills}
                onChange={(event) => setSkills(event.target.value)}
                placeholder="Describe your services and skills"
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
            </>
          )}

          {(role === "seller" || role === "both") && (
            <>
              <div className="signup-divider" />
              <h2>Reseller and business details</h2>

              <label htmlFor="business-name">Business or store name</label>
              <input
                id="business-name"
                value={businessName}
                onChange={(event) => setBusinessName(event.target.value)}
                placeholder="Your store name"
                required
              />

              <label htmlFor="business-description">Business description</label>
              <textarea
                id="business-description"
                rows={3}
                value={businessDescription}
                onChange={(event) => setBusinessDescription(event.target.value)}
                placeholder="Describe your business"
              />

              <label htmlFor="products">Products you sell</label>
              <textarea
                id="products"
                rows={3}
                value={products}
                onChange={(event) => setProducts(event.target.value)}
                placeholder="List your products or product categories"
              />

              <label htmlFor="business-status">Business status</label>
              <select
                id="business-status"
                value={businessStatus}
                onChange={(event) => setBusinessStatus(event.target.value)}
              >
                <option value="">Select status</option>
                <option value="operating">Currently operating</option>
                <option value="starting">Starting a new business</option>
                <option value="reseller">Reseller</option>
                <option value="wholesaler">Wholesaler</option>
              </select>
            </>
          )}

          <div className="signup-divider" />
          <h2>Contact preferences</h2>

          <label htmlFor="contact-preference">Preferred contact method</label>
          <select
            id="contact-preference"
            value={contactPreference}
            onChange={(event) => setContactPreference(event.target.value)}
          >
            <option>AFRINET in-app messages</option>
            <option>Phone call</option>
            <option>Both in-app messages and phone</option>
          </select>

          {error && <p className="auth-error" role="alert">{error}</p>}

          <button className="auth-submit" type="submit" disabled={busy}>
            {busy ? "Saving your account..." : "Save account and continue"}
          </button>
        </form>
      </section>
    </main>
  );
}
