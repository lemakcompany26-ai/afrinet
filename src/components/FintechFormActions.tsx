
import {
  ArrowLeft,
  ArrowRight,
  LoaderCircle,
  Check,
} from "lucide-react";

interface Props {
  onBack?: () => void;
  submitLabel?: string;
  loading?: boolean;
  disabled?: boolean;
  backLabel?: string;
  successLabel?: string;
  showSuccessIcon?: boolean;
}

export default function FintechFormActions({
  onBack,
  submitLabel = "Continue",
  loading = false,
  disabled = false,
  backLabel = "Back",
  successLabel,
  showSuccessIcon = false,
}: Props) {
  return (
    <div
      className="afrinet-form-actions"
      style={{
        display: "flex",
        flexWrap: "wrap",
        gap: 10,
        alignItems: "center",
      }}
    >
      {onBack && (
        <button
          type="button"
          className="afrinet-secondary-action"
          onClick={onBack}
          disabled={loading}
        >
          <ArrowLeft size={17} />
          {backLabel}
        </button>
      )}

      <button
        type="submit"
        className="afrinet-primary-action"
        disabled={disabled || loading}
        aria-busy={loading}
      >
        {loading ? (
          <>
            <LoaderCircle
              className="afrinet-spin"
              size={18}
            />
            Saving...
          </>
        ) : (
          <>
            {showSuccessIcon ? (
              <Check size={18} />
            ) : null}

            {successLabel || submitLabel}

            {!showSuccessIcon && (
              <ArrowRight size={18} />
            )}
          </>
        )}
      </button>
    </div>
  );
}
