import { useState } from "react";

interface Props {
  onClick: () => Promise<void>;
  disabled?: boolean;
}

export default function GoogleSignInCard({
  onClick,
  disabled = false,
}: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleClick() {
    setBusy(true);
    setError("");

    try {
      await onClick();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Google sign-in could not be started."
      );
      setBusy(false);
    }
  }

  return (
    <div className="afrinet-google-card-wrap">
      <button
        type="button"
        className="afrinet-google-card"
        onClick={handleClick}
        disabled={disabled || busy}
      >
        <span className="afrinet-google-logo" aria-hidden="true">
          G
        </span>

        <span className="afrinet-google-copy">
          <strong>{busy ? "Connecting to Google..." : "Continue with Google"}</strong>
          <small>Secure account sign-in</small>
        </span>

        <span className="afrinet-google-arrow">→</span>
      </button>

      {error && (
        <p className="auth-error" role="alert">{error}</p>
      )}
    </div>
  );
}
