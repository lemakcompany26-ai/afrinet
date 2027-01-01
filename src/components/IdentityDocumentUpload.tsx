import { useRef, useState, type ChangeEvent } from "react";
import { ImagePlus, X } from "lucide-react";

export interface IdentityDocumentFiles {
  front: File | null;
  back: File | null;
}

interface Props {
  value: IdentityDocumentFiles;
  onChange: (value: IdentityDocumentFiles) => void;
  requireBack?: boolean;
  disabled?: boolean;
}

export default function IdentityDocumentUpload({
  value,
  onChange,
  requireBack = false,
  disabled = false,
}: Props) {
  const frontRef = useRef<HTMLInputElement>(null);
  const backRef = useRef<HTMLInputElement>(null);

  const [frontPreview, setFrontPreview] = useState("");
  const [backPreview, setBackPreview] = useState("");
  const [error, setError] = useState("");

  function selectFile(
    event: ChangeEvent<HTMLInputElement>,
    side: "front" | "back"
  ) {
    const file = event.target.files?.[0];
    if (!file) return;

    setError("");

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Upload a JPG, PNG or WEBP image.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Each image must be 5 MB or smaller.");
      event.target.value = "";
      return;
    }

    const preview = URL.createObjectURL(file);

    if (side === "front") {
      if (frontPreview) URL.revokeObjectURL(frontPreview);
      setFrontPreview(preview);
      onChange({ ...value, front: file });
    } else {
      if (backPreview) URL.revokeObjectURL(backPreview);
      setBackPreview(preview);
      onChange({ ...value, back: file });
    }

    event.target.value = "";
  }

  function removeFile(side: "front" | "back") {
    if (side === "front") {
      if (frontPreview) URL.revokeObjectURL(frontPreview);
      setFrontPreview("");
      onChange({ ...value, front: null });
    } else {
      if (backPreview) URL.revokeObjectURL(backPreview);
      setBackPreview("");
      onChange({ ...value, back: null });
    }
  }

  return (
    <section className="identity-document-upload">
      <h3>Upload identity document</h3>
      <p>
        Use a clear image where the document details can be read.
        Your identity document should remain private.
      </p>

      <input
        ref={frontRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        hidden
        disabled={disabled}
        onChange={(event) => selectFile(event, "front")}
      />

      <input
        ref={backRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        hidden
        disabled={disabled}
        onChange={(event) => selectFile(event, "back")}
      />

      <div className="identity-upload-grid">
        <div className="identity-upload-item">
          <strong>Front of document</strong>

          {frontPreview ? (
            <div className="identity-preview">
              <img src={frontPreview} alt="Document front preview" />
              <button
                type="button"
                disabled={disabled}
                onClick={() => removeFile("front")}
                aria-label="Remove front image"
              >
                <X size={16} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={disabled}
              onClick={() => frontRef.current?.click()}
            >
              <ImagePlus size={18} /> Upload front
            </button>
          )}
        </div>

        <div className="identity-upload-item">
          <strong>
            Back of document {requireBack ? "(required)" : "(if applicable)"}
          </strong>

          {backPreview ? (
            <div className="identity-preview">
              <img src={backPreview} alt="Document back preview" />
              <button
                type="button"
                disabled={disabled}
                onClick={() => removeFile("back")}
                aria-label="Remove back image"
              >
                <X size={16} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={disabled}
              onClick={() => backRef.current?.click()}
            >
              <ImagePlus size={18} /> Upload back
            </button>
          )}
        </div>
      </div>

      {error && <p className="auth-error" role="alert">{error}</p>}
    </section>
  );
}
