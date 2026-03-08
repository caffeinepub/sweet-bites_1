import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CATEGORY_LABELS, WHATSAPP_NUMBER } from "@/lib/constants";
import {
  buildWhatsAppLink,
  formatNaira,
  getPlaceholderImage,
} from "@/lib/imageUtils";
import { cn } from "@/lib/utils";
import { ChevronRight, MessageCircle } from "lucide-react";
import { motion } from "motion/react";
import type { Product } from "../backend.d";
import { StarRating } from "./StarRating";

interface ProductCardProps {
  product: Product & { _image?: string };
  rating?: number;
  index: number;
  onNavigate: (id: string) => void;
  imageUrl?: string;
}

export function ProductCard({
  product,
  rating = 0,
  index,
  onNavigate,
  imageUrl,
}: ProductCardProps) {
  // Priority: explicit imageUrl prop > _image field > placeholder
  const imgSrc =
    imageUrl ?? product._image ?? getPlaceholderImage(product.category);

  const categoryLabel = CATEGORY_LABELS[product.category] ?? product.category;

  const whatsappUrl = buildWhatsAppLink(
    WHATSAPP_NUMBER,
    product.name,
    product.price,
  );

  return (
    <motion.article
      data-ocid={`home.product.item.${index}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      className="group bg-card rounded-2xl overflow-hidden card-shadow hover:card-shadow-hover transition-all duration-300 cursor-pointer flex flex-col"
      onClick={() => onNavigate(product.id)}
    >
      {/* Image */}
      <div className="relative aspect-square overflow-hidden bg-muted">
        <img
          src={imgSrc}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = getPlaceholderImage(
              product.category,
            );
          }}
        />
        <div className="absolute top-3 left-3">
          <Badge
            variant="secondary"
            className="text-xs font-medium bg-white/90 text-foreground backdrop-blur-sm border-0 shadow-sm"
          >
            {categoryLabel}
          </Badge>
        </div>
        {rating > 0 && (
          <div className="absolute top-3 right-3">
            <div className="flex items-center gap-1 bg-white/90 backdrop-blur-sm rounded-full px-2 py-1 shadow-sm">
              <StarRating rating={Math.round(rating)} size="sm" />
              <span className="text-xs font-semibold text-foreground ml-0.5">
                {rating.toFixed(1)}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-col flex-1 p-4 gap-2">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-sm leading-tight text-foreground line-clamp-2 flex-1">
            {product.name}
          </h3>
          <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5 group-hover:text-primary transition-colors" />
        </div>

        <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
          {product.description}
        </p>

        <div className="mt-auto pt-2 flex items-center justify-between">
          <span className="font-display font-bold text-base text-[oklch(0.58_0.15_72)]">
            {formatNaira(product.price)}
          </span>
          {rating > 0 && <StarRating rating={Math.round(rating)} size="sm" />}
        </div>

        <Button
          data-ocid={`home.product.whatsapp_button.${index}`}
          asChild
          className={cn(
            "w-full h-10 text-xs font-semibold rounded-xl mt-1",
            "gold-gradient text-[oklch(0.15_0.02_50)] border-0",
            "hover:opacity-90 transition-opacity shadow-gold/30 shadow-md",
          )}
          onClick={(e) => e.stopPropagation()}
        >
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Order ${product.name} on WhatsApp`}
          >
            <MessageCircle className="w-3.5 h-3.5 mr-1.5" />
            Order on WhatsApp
          </a>
        </Button>
      </div>
    </motion.article>
  );
}

// Skeleton
export function ProductCardSkeleton({ index }: { index: number }) {
  return (
    <div
      data-ocid={`home.product.item.${index}`}
      className="bg-card rounded-2xl overflow-hidden card-shadow animate-pulse"
    >
      <div className="aspect-square bg-muted" />
      <div className="p-4 space-y-3">
        <div className="h-4 bg-muted rounded-full w-3/4" />
        <div className="h-3 bg-muted rounded-full w-full" />
        <div className="h-3 bg-muted rounded-full w-2/3" />
        <div className="h-9 bg-muted rounded-xl mt-2" />
      </div>
    </div>
  );
}
