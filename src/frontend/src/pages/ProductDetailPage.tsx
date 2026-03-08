import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { StarRating } from "@/components/StarRating";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { loadConfig } from "@/config";
import {
  useAverageRating,
  useProduct,
  useProductReviews,
  useSubmitReview,
} from "@/hooks/useQueries";
import { CATEGORY_LABELS, WHATSAPP_NUMBER } from "@/lib/constants";
import {
  buildWhatsAppLink,
  formatDate,
  formatNaira,
  getPlaceholderImage,
  getStorageImageUrl,
} from "@/lib/imageUtils";
import { useNavigate, useParams } from "@tanstack/react-router";
import { ArrowLeft, CheckCircle, Loader2, MessageCircle } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import type { Review } from "../backend.d";

export function ProductDetailPage() {
  const { id } = useParams({ from: "/main-layout/product/$id" });
  const navigate = useNavigate();

  const { data: product, isLoading: productLoading } = useProduct(id);
  const { data: reviews, isLoading: reviewsLoading } = useProductReviews(id);
  const { data: avgRating } = useAverageRating(id);
  const submitReview = useSubmitReview();

  // Form state
  const [name, setName] = useState("");
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [storageConfig, setStorageConfig] = useState<{
    storageGatewayUrl: string;
    canisterId: string;
    projectId: string;
  } | null>(null);

  useEffect(() => {
    loadConfig()
      .then((cfg) => {
        setStorageConfig({
          storageGatewayUrl: cfg.storage_gateway_url,
          canisterId: cfg.backend_canister_id,
          projectId: cfg.project_id,
        });
      })
      .catch(() => {
        // non-fatal — falls back to placeholder
      });
  }, []);

  const displayProduct = product;
  const displayRating = avgRating ?? 0;

  const imgSrc =
    displayProduct?.imageId && storageConfig
      ? getStorageImageUrl(
          displayProduct.imageId,
          storageConfig.storageGatewayUrl,
          storageConfig.canisterId,
          storageConfig.projectId,
        )
      : getPlaceholderImage(displayProduct?.category);

  const whatsappUrl = displayProduct
    ? buildWhatsAppLink(
        WHATSAPP_NUMBER,
        displayProduct.name,
        displayProduct.price,
      )
    : `https://wa.me/${WHATSAPP_NUMBER}`;

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!name.trim()) newErrors.name = "Please enter your name";
    if (rating === 0) newErrors.rating = "Please select a rating";
    if (!comment.trim()) newErrors.comment = "Please write a comment";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const review: Review = {
      id: crypto.randomUUID(),
      productId: id,
      customerName: name.trim(),
      rating: BigInt(rating),
      comment: comment.trim(),
      createdAt: BigInt(Date.now() * 1_000_000),
    };

    try {
      await submitReview.mutateAsync({ productId: id, review });
      setSubmitted(true);
      setName("");
      setRating(0);
      setComment("");
      setErrors({});
    } catch (err) {
      console.error("Failed to submit review:", err);
    }
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-6 max-w-2xl">
        {/* Back */}
        <button
          type="button"
          data-ocid="product_detail.back_link"
          onClick={() => navigate({ to: "/" })}
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6 touch-target"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Shop
        </button>

        {/* Product */}
        {productLoading && !displayProduct ? (
          <div className="space-y-4">
            <Skeleton className="aspect-square w-full rounded-2xl" />
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-5 w-1/3" />
            <Skeleton className="h-20 w-full" />
          </div>
        ) : displayProduct ? (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            {/* Image */}
            <div className="aspect-square md:aspect-[4/3] w-full rounded-2xl overflow-hidden mb-6 card-shadow">
              <img
                src={imgSrc}
                alt={displayProduct.name}
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src =
                    getPlaceholderImage(displayProduct.category);
                }}
              />
            </div>

            {/* Details */}
            <div className="space-y-4">
              <div>
                <span className="text-xs font-semibold text-[oklch(0.65_0.15_75)] uppercase tracking-widest">
                  {CATEGORY_LABELS[displayProduct.category] ??
                    displayProduct.category}
                </span>
                <h1 className="font-display text-2xl md:text-3xl font-bold text-foreground mt-1">
                  {displayProduct.name}
                </h1>
              </div>

              <div className="flex items-center gap-4">
                <span className="font-display text-2xl font-bold text-[oklch(0.58_0.15_72)]">
                  {formatNaira(displayProduct.price)}
                </span>
                {displayRating > 0 && (
                  <div className="flex items-center gap-2">
                    <StarRating rating={Math.round(displayRating)} size="md" />
                    <span className="text-sm text-muted-foreground">
                      ({displayRating.toFixed(1)})
                    </span>
                  </div>
                )}
              </div>

              <p className="text-muted-foreground leading-relaxed text-sm md:text-base">
                {displayProduct.description}
              </p>

              <Button
                data-ocid="product_detail.whatsapp_button"
                asChild
                className="w-full h-12 text-sm font-semibold rounded-xl gold-gradient text-[oklch(0.15_0.02_50)] border-0 hover:opacity-90 transition-opacity shadow-gold/30 shadow-md"
              >
                <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                  <MessageCircle className="w-4 h-4 mr-2" />
                  Order on WhatsApp
                </a>
              </Button>
            </div>
          </motion.div>
        ) : (
          <div className="text-center py-16">
            <p className="text-muted-foreground">Product not found.</p>
          </div>
        )}

        {/* Reviews */}
        <section className="mt-10">
          <h2 className="font-display text-xl font-bold text-foreground mb-6">
            Customer Reviews
          </h2>

          {/* Existing Reviews */}
          {reviewsLoading ? (
            <div className="space-y-4 mb-8">
              {[1, 2].map((i) => (
                <div
                  key={i}
                  className="bg-card rounded-2xl p-4 card-shadow space-y-2 animate-pulse"
                >
                  <div className="h-4 bg-muted rounded w-1/3" />
                  <div className="h-3 bg-muted rounded w-1/4" />
                  <div className="h-12 bg-muted rounded w-full" />
                </div>
              ))}
            </div>
          ) : reviews && reviews.length > 0 ? (
            <div className="space-y-4 mb-8">
              {reviews.map((review, i) => (
                <motion.div
                  key={review.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="bg-card rounded-2xl p-4 card-shadow"
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <p className="font-semibold text-sm text-foreground">
                        {review.customerName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(review.createdAt)}
                      </p>
                    </div>
                    <StarRating rating={Number(review.rating)} size="sm" />
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {review.comment}
                  </p>
                </motion.div>
              ))}
            </div>
          ) : (
            <div
              data-ocid="product_detail.reviews.empty_state"
              className="bg-card rounded-2xl p-8 card-shadow text-center mb-8"
            >
              <div className="text-3xl mb-2">⭐</div>
              <p className="font-semibold text-foreground mb-1">
                No reviews yet
              </p>
              <p className="text-sm text-muted-foreground">
                Be the first to share your experience!
              </p>
            </div>
          )}

          {/* Review Form */}
          {submitted ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-card rounded-2xl p-6 card-shadow flex items-center gap-4"
            >
              <CheckCircle className="w-8 h-8 text-green-500 shrink-0" />
              <div>
                <p className="font-semibold text-foreground">
                  Thank you for your review!
                </p>
                <p className="text-sm text-muted-foreground">
                  Your feedback helps other customers.
                </p>
              </div>
            </motion.div>
          ) : (
            <div className="bg-card rounded-2xl p-5 card-shadow">
              <h3 className="font-semibold text-foreground mb-4 text-base">
                Leave a Review
              </h3>
              <form onSubmit={handleSubmitReview} className="space-y-4">
                <div>
                  <Label
                    htmlFor="review-name"
                    className="text-sm font-medium mb-1.5 block"
                  >
                    Your Name
                  </Label>
                  <Input
                    id="review-name"
                    data-ocid="review_form.input"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Adaeze Okafor"
                    className="rounded-xl h-11"
                  />
                  {errors.name && (
                    <p className="text-xs text-destructive mt-1">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <Label className="text-sm font-medium mb-1.5 block">
                    Rating
                  </Label>
                  <StarRating
                    rating={rating}
                    size="lg"
                    interactive
                    onRatingChange={setRating}
                    markerPrefix="review_form.star"
                  />
                  {errors.rating && (
                    <p className="text-xs text-destructive mt-1">
                      {errors.rating}
                    </p>
                  )}
                </div>

                <div>
                  <Label
                    htmlFor="review-comment"
                    className="text-sm font-medium mb-1.5 block"
                  >
                    Comment
                  </Label>
                  <Textarea
                    id="review-comment"
                    data-ocid="review_form.textarea"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Tell us about your experience..."
                    rows={4}
                    className="rounded-xl resize-none"
                  />
                  {errors.comment && (
                    <p className="text-xs text-destructive mt-1">
                      {errors.comment}
                    </p>
                  )}
                </div>

                <Button
                  data-ocid="review_form.submit_button"
                  type="submit"
                  disabled={submitReview.isPending}
                  className="w-full h-11 rounded-xl gold-gradient text-[oklch(0.15_0.02_50)] border-0 font-semibold hover:opacity-90 transition-opacity"
                >
                  {submitReview.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    "Submit Review"
                  )}
                </Button>

                {submitReview.isError && (
                  <p
                    data-ocid="review_form.error_state"
                    className="text-xs text-destructive text-center"
                  >
                    Failed to submit review. Please try again.
                  </p>
                )}
              </form>
            </div>
          )}
        </section>
      </div>

      <FloatingWhatsApp />
    </div>
  );
}
