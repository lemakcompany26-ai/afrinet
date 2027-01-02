import { ArrowLeft, ArrowRight, LoaderCircle } from "lucide-react";

interface Props {
  onBack?: () => void;
  submitLabel?: string;
  loading?: boolean;
  disabled?: boolean;
  backLabel?: string;
}

export default function FintechFormActions({
  onBack,
  submitLabel = "Continue",
  loading = false,
  disabled = false,
  backLabel = "Back",
}: Props) {
  return (
    <div className="afrinet-form-actions">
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
      >
        {loading ? (
          <>
            <LoaderCircle className="afrinet-spin" size={18} />
            Saving...
          </>
        ) : (
          <>
            {submitLabel}
            <ArrowRight size={18} />
          </>
        )}
      </button>
    </div>
  );
}
