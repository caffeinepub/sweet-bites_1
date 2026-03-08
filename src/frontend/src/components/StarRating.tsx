import { cn } from "@/lib/utils";
import { Star } from "lucide-react";

interface StarRatingProps {
  rating: number;
  maxStars?: number;
  size?: "sm" | "md" | "lg";
  interactive?: boolean;
  onRatingChange?: (rating: number) => void;
  className?: string;
  markerPrefix?: string;
}

export function StarRating({
  rating,
  maxStars = 5,
  size = "md",
  interactive = false,
  onRatingChange,
  className,
  markerPrefix,
}: StarRatingProps) {
  const sizeClass = {
    sm: "w-3.5 h-3.5",
    md: "w-4.5 h-4.5",
    lg: "w-6 h-6",
  }[size];

  const stars = Array.from({ length: maxStars }, (_, i) => i + 1);

  return (
    <div className={cn("flex items-center gap-0.5", className)}>
      {stars.map((star) => (
        <button
          key={star}
          type="button"
          data-ocid={markerPrefix ? `${markerPrefix}.${star}` : undefined}
          onClick={
            interactive && onRatingChange
              ? () => onRatingChange(star)
              : undefined
          }
          className={cn(
            "transition-all duration-150",
            interactive
              ? "cursor-pointer hover:scale-110 touch-target"
              : "cursor-default pointer-events-none",
          )}
          disabled={!interactive}
          aria-label={
            interactive
              ? `Rate ${star} star${star !== 1 ? "s" : ""}`
              : undefined
          }
        >
          <Star
            className={cn(
              sizeClass,
              star <= rating
                ? "fill-[oklch(0.72_0.14_75)] text-[oklch(0.72_0.14_75)]"
                : "fill-transparent text-[oklch(0.80_0.02_70)]",
            )}
          />
        </button>
      ))}
    </div>
  );
}
