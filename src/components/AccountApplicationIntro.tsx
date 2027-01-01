import {
  BriefcaseBusiness,
  Store,
  ShieldCheck,
  ClipboardCheck,
} from "lucide-react";

interface Props {
  type: "professional" | "seller";
}

export default function AccountApplicationIntro({ type }: Props) {
  const professional = type === "professional";

  const title = professional
    ? "Become an AFRINET professional"
    : "Open your AFRINET store";

  const description = professional
    ? "Create a professional profile, list your services and show customers examples of your work."
    : "Set up your store, publish your products and make your business discoverable to customers.";

  const requirements = professional
    ? [
        "Professional name and profile information",
        "Service categories and pricing",
        "Work samples or portfolio",
        "Identity verification",
      ]
    : [
        "Store name and business information",
        "Store location and contact details",
        "Product listings and photos",
        "Identity verification",
      ];

  const MainIcon = professional ? BriefcaseBusiness : Store;

  return (
    <section className="account-application-intro">
      <div className="account-application-icon">
        <MainIcon size={30} />
      </div>

      <span className="section-kicker">
        {professional ? "PROFESSIONAL APPLICATION" : "SELLER APPLICATION"}
      </span>

      <h1>{title}</h1>
      <p>{description}</p>

      <div className="account-application-requirements">
        <h2>What you will need</h2>

        {requirements.map((item) => (
          <div key={item}>
            <ClipboardCheck size={18} />
            <span>{item}</span>
          </div>
        ))}
      </div>

      <div className="account-application-note">
        <ShieldCheck size={19} />
        <p>
          Your application and listings are reviewed separately.
          Submitting an application does not automatically publish
          your services or products.
        </p>
      </div>
    </section>
  );
}
