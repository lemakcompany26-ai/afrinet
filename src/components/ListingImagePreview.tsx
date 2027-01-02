import { X } from "lucide-react";

interface Props {
  images: string[];
  onRemove?: (index: number) => void;
}

export default function ListingImagePreview({
  images,
  onRemove,
}: Props) {
  if (!images.length) return null;

  return (
    <div className="afrinet-listing-image-grid">
      {images.map((url, index) => (
        <div className="afrinet-listing-image" key={`${url}-${index}`}>
          <img src={url} alt={`Listing image ${index + 1}`} />

          {onRemove && (
            <button
              type="button"
              aria-label={`Remove image ${index + 1}`}
              onClick={() => onRemove(index)}
            >
              <X size={15} />
            </button>
          )}

          {index === 0 && <span>Cover</span>}
        </div>
      ))}
    </div>
  );
}
