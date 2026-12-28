
import { useMemo, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  SkipForward,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { saveOnboarding } from "../lib/onboarding";
import { readableAuthError } from "../lib/authErrors";

import type {
  OnboardingAnswers,
  PreRegistrationAnswers,
  JoinReason,
  UserRole,
} from "../types/onboarding";

type Question = {
  key: keyof OnboardingAnswers;
  title: string;
  description: string;
  placeholder: string;
  type: "text" | "textarea" | "select";
  options?: string[];
};

const questions: Question[] = [
  {
    key: "full_name",
    title: "What is your full name?",
    description: "Tell us the name you want people to recognise.",
    placeholder: "Enter your full name",
    type: "text",
  },
  {
    key: "state",
    title: "Which state do you live or operate in?",
    description: "This helps us connect you with opportunities nearby.",
    placeholder: "Select your state",
    type: "select",
    options: [
      "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi",
      "Bayelsa", "Benue", "Borno", "Cross River", "Delta",
      "Ebonyi", "Edo", "Ekiti", "Enugu", "FCT Abuja",
      "Gombe", "Imo", "Jigawa", "Kaduna", "Kano",
      "Katsina", "Kebbi", "Kogi", "Kwara", "Lagos",
      "Nasarawa", "Niger", "Ogun", "Ondo", "Osun",
      "Oyo", "Plateau", "Rivers", "Sokoto", "Taraba",
      "Yobe", "Zamfara",
    ],
  },
  {
    key: "city",
    title: "Which city or town are you based in?",
    description: "Add your city, town or local area.",
    placeholder: "e.g. Ibadan",
    type: "text",
  },
  {
    key: "main_goal",
    title: "What do you mainly want to achieve on AFRINET?",
    description: "Tell us the most important thing you want to do here.",
    placeholder: "Describe your main goal",
    type: "textarea",
  },
  {
    key: "skills_services",
    title: "What skills, profession or services do you offer?",
    description: "If you are a customer, tell us what services you may need.",
    placeholder: "e.g. electrician, lawyer, mechanic, catering...",
    type: "textarea",
  },
  {
    key: "buying_interests",
    title: "What products or services are you interested in buying?",
    description: "List the things you may search for on AFRINET.",
    placeholder: "What are you interested in buying?",
    type: "textarea",
  },
  {
    key: "products_to_sell",
    title: "What products do you sell or plan to sell?",
    description: "If you do not sell products, you can skip this question.",
    placeholder: "Describe your products",
    type: "textarea",
  },
  {
    key: "business_status",
    title: "Do you currently own or manage a business?",
    description: "Choose the answer that best describes your situation.",
    placeholder: "Choose your business status",
    type: "select",
    options: [
      "Yes, I own a business",
      "Yes, I manage a business",
      "No, but I plan to start one",
      "No, I am currently a customer",
    ],
  },
  {
    key: "contact_preference",
    title: "How would you prefer people to contact you?",
    description: "Choose how you would like to communicate.",
    placeholder: "Choose a contact preference",
    type: "select",
    options: [
      "AFRINET in-app messages",
      "Phone call",
      "Both in-app messages and phone",
    ],
  },
  {
    key: "platform_expectations",
    title: "What would make AFRINET most useful to you?",
    description: "Share any expectations, ideas or features you would value.",
    placeholder: "Tell us what you expect from AFRINET...",
    type: "textarea",
  },
];

const emptyAnswers: OnboardingAnswers = {
  full_name: "",
  state: "",
  city: "",
  main_goal: "",
  skills_services: "",
  buying_interests: "",
  products_to_sell: "",
  business_status: "",
  contact_preference: "",
  platform_expectations: "",
};

const validJoinReasons: JoinReason[] = [
  "find_professional",
  "buy_products",
  "sell_products",
  "offer_services",
  "grow_business",
];

const validRoles: UserRole[] = [
  "customer",
  "professional",
  "business_owner",
  "reseller",
  "wholesaler",
  "multiple_roles",
];

function recoverPreRegistration(
  metadata: Record<string, unknown>,
  accountType?: string | null,
  answers?: OnboardingAnswers
): PreRegistrationAnswers {
  const stored = metadata.pre_registration as
    | Partial<PreRegistrationAnswers>
    | undefined;

  if (
    stored &&
    validJoinReasons.includes(stored.join_reason as JoinReason) &&
    validRoles.includes(stored.user_role as UserRole)
  ) {
    return {
      join_reason: stored.join_reason as JoinReason,
      user_role: stored.user_role as UserRole,
    };
  }

  let userRole: UserRole = "customer";

  if (accountType === "professional") {
    userRole = "professional";
  } else if (accountType === "business") {
    userRole = "business_owner";
  } else if (accountType === "both") {
    userRole = "multiple_roles";
  } else if (answers) {
    const businessStatus = answers.business_status.toLowerCase();
    const products = answers.products_to_sell.trim().toLowerCase();
    const skills = answers.skills_services.trim().toLowerCase();

    if (
      businessStatus.includes("own") ||
      businessStatus.includes("manage") ||
      (products && products !== "not applicable" && products !== "n/a")
    ) {
      userRole = "business_owner";
    } else if (
      skills &&
      skills !== "not applicable" &&
      skills !== "n/a"
    ) {
      userRole = "professional";
    }
  }

  let joinReason: JoinReason = "find_professional";

  if (userRole === "professional") {
    joinReason = "offer_services";
  } else if (
    (["business_owner", "reseller", "wholesaler"] as UserRole[])
      .includes(userRole)
  ) {
    joinReason = "sell_products";
  } else if (userRole === "multiple_roles") {
    joinReason = "grow_business";
  }

  return {
    join_reason: joinReason,
    user_role: userRole,
  };
}

function getAccountType(role: UserRole) {
  if (role === "professional") return "professional" as const;

  if (
    (["business_owner", "reseller", "wholesaler"] as UserRole[])
      .includes(role)
  ) {
    return "business" as const;
  }

  if (role === "multiple_roles") return "both" as const;

  return "customer" as const;
}

export default function OnboardingPage() {
  const { user, profile, updateProfile } = useAuth();
  const navigate = useNavigate();

  const [answers, setAnswers] = useState<OnboardingAnswers>(() => ({
    ...emptyAnswers,
    full_name:
      user?.user_metadata?.full_name?.toString() ??
      profile?.full_name ??
      "",
  }));

  const [step, setStep] = useState(0);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const question = questions[step];
  const currentValue = answers[question.key];

  const progress = useMemo(
    () => ((step + 1) / questions.length) * 100,
    [step]
  );

  function updateAnswer(value: string) {
    setAnswers((previous) => ({
      ...previous,
      [question.key]: value,
    }));
  }

  function nextStep() {
    setError("");

    if (!currentValue.trim()) {
      setError("Please answer this question or choose Skip.");
      return;
    }

    if (step < questions.length - 1) {
      setStep((current) => current + 1);
    }
  }

  function skipStep() {
    setError("");

    if (step < questions.length - 1) {
      setStep((current) => current + 1);
      return;
    }

    void finishOnboarding();
  }

  async function finishOnboarding() {
    if (!user || busy) return;

    setBusy(true);
    setError("");

    try {
      const metadata = (user.user_metadata ?? {}) as Record<
        string,
        unknown
      >;

      const preRegistration = recoverPreRegistration(
        metadata,
        profile?.account_type,
        answers
      );

      // Save onboarding completion and any answers supplied.
      // This is what the onboarding route guard checks.
      await saveOnboarding(
        user.id,
        preRegistration,
        answers
      );

      // Profile details are helpful but should not prevent
      // a user from entering AFRINET if this optional update fails.
      const profileUpdates: Parameters<typeof updateProfile>[0] = {
        account_type: getAccountType(preRegistration.user_role),
        profile_completed: true,
      };

      const fullName = answers.full_name.trim();

      if (fullName) {
        profileUpdates.full_name = fullName;
      }

      const location = [
        answers.city.trim(),
        answers.state.trim(),
      ]
        .filter(Boolean)
        .join(", ");

      if (location) {
        profileUpdates.location = location;
      }

      try {
        await updateProfile(profileUpdates);
      } catch (profileError) {
        console.error(
          "AFRINET optional profile update failed:",
          profileError
        );
      }

      navigate("/account", { replace: true });
    } catch (err) {
      console.error("AFRINET onboarding completion failed:", err);

      setError(
        readableAuthError(
          err instanceof Error
            ? err.message
            : "We could not complete onboarding. Please try again."
        )
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await finishOnboarding();
  }

  if (!user) {
    return (
      <main className="auth-page">
        <section className="auth-card">
          <h1>Sign in to continue</h1>
          <p className="auth-description">
            Sign in to complete your AFRINET onboarding.
          </p>
          <button
            className="auth-submit"
            onClick={() => navigate("/login")}
          >
            Go to sign in
          </button>
        </section>
      </main>
    );
  }

  return (
    <main className="auth-page onboarding-page">
      <section className="auth-card auth-card-wide onboarding-card">
        <div className="auth-brand-mark">A</div>

        <span className="section-kicker">
          PERSONALISE YOUR AFRINET
        </span>

        <h1>Let's get to know you</h1>

        <p className="auth-description">
          Answer these ten questions to personalise your AFRINET experience.
          You can skip any question.
        </p>

        <div className="onboarding-progress-label">
          <span>
            QUESTION {step + 1} OF {questions.length}
          </span>
          <strong>{Math.round(progress)}%</strong>
        </div>

        <div className="onboarding-progress-track">
          <div style={{ width: `${progress}%` }} />
        </div>

        <form
          className="auth-form onboarding-form"
          onSubmit={handleSubmit}
        >
          <span className="onboarding-step-number">
            {String(step + 1).padStart(2, "0")}
          </span>

          <h2>{question.title}</h2>

          <p className="onboarding-question-description">
            {question.description}
          </p>

          {question.type === "select" ? (
            <select
              value={currentValue}
              onChange={(event) =>
                updateAnswer(event.target.value)
              }
              disabled={busy}
            >
              <option value="">
                {question.placeholder}
              </option>

              {question.options?.map((option) => (
                <option value={option} key={option}>
                  {option}
                </option>
              ))}
            </select>
          ) : question.type === "textarea" ? (
            <textarea
              value={currentValue}
              onChange={(event) =>
                updateAnswer(event.target.value)
              }
              placeholder={question.placeholder}
              rows={5}
              disabled={busy}
            />
          ) : (
            <input
              value={currentValue}
              onChange={(event) =>
                updateAnswer(event.target.value)
              }
              placeholder={question.placeholder}
              disabled={busy}
            />
          )}

          {error && (
            <p className="auth-error" role="alert">
              {error}
            </p>
          )}

          <div className="onboarding-controls">
            <button
              type="button"
              className="onboarding-back"
              onClick={() => {
                setError("");
                setStep((current) => Math.max(0, current - 1));
              }}
              disabled={step === 0 || busy}
            >
              <ArrowLeft size={16} />
              Back
            </button>

            {step < questions.length - 1 ? (
              <button
                type="button"
                className="auth-submit onboarding-next"
                onClick={nextStep}
                disabled={busy}
              >
                Continue
                <ArrowRight size={16} />
              </button>
            ) : (
              <button
                type="submit"
                className="auth-submit onboarding-next"
                disabled={busy}
              >
                {busy ? (
                  "Completing AFRINET setup..."
                ) : (
                  <>
                    <CheckCircle2 size={17} />
                    Continue to AFRINET
                  </>
                )}
              </button>
            )}
          </div>

          <button
            type="button"
            className="onboarding-back"
            onClick={skipStep}
            disabled={busy}
            style={{
              width: "100%",
              justifyContent: "center",
              marginTop: "12px",
              border: "1px solid rgba(255,255,255,0.14)",
              padding: "13px",
              borderRadius: "12px",
            }}
          >
            <SkipForward size={16} />
            {step === questions.length - 1
              ? "Skip and go to AFRINET"
              : "Skip this question"}
          </button>

          <p
            style={{
              textAlign: "center",
              fontSize: "12px",
              opacity: 0.65,
              marginTop: "10px",
            }}
          >
            Your answers are optional. You can update your profile later.
          </p>
        </form>
      </section>
    </main>
  );
}
