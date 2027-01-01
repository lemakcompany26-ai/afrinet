interface Props {
  fullName: string;
  channel: "email" | "sms" | "whatsapp";
  email: string;
  phone: string;
  documentType: string;
  address: string;
  frontSelected: boolean;
  backSelected: boolean;
}

const channelLabels = {
  email: "Email",
  sms: "Phone / SMS",
  whatsapp: "WhatsApp",
};

export default function IdentityVerificationReview({
  fullName,
  channel,
  email,
  phone,
  documentType,
  address,
  frontSelected,
  backSelected,
}: Props) {
  return (
    <section className="identity-review-card">
      <span className="section-kicker">FINAL CHECK</span>
      <h2>Review your information</h2>
      <p>
        Confirm that the details below are correct before submitting
        your identity verification.
      </p>

      <dl>
        <div>
          <dt>Full name</dt>
          <dd>{fullName || "Not provided"}</dd>
        </div>

        <div>
          <dt>Verification channel</dt>
          <dd>{channelLabels[channel]}</dd>
        </div>

        <div>
          <dt>Email</dt>
          <dd>{email || "Not provided"}</dd>
        </div>

        <div>
          <dt>Phone</dt>
          <dd>{phone || "Not provided"}</dd>
        </div>

        <div>
          <dt>Identity document</dt>
          <dd>{documentType || "Not selected"}</dd>
        </div>

        <div>
          <dt>Address</dt>
          <dd>{address || "Not provided"}</dd>
        </div>

        <div>
          <dt>Front image</dt>
          <dd>{frontSelected ? "Selected" : "Missing"}</dd>
        </div>

        <div>
          <dt>Back image</dt>
          <dd>{backSelected ? "Selected" : "Not selected"}</dd>
        </div>
      </dl>

      <p className="identity-review-privacy">
        Your identity documents are private verification information
        and must not be displayed on your public AFRINET profile.
      </p>
    </section>
  );
}
