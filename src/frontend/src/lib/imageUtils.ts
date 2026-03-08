import type { HttpAgent } from "@icp-sdk/core/agent";
import { StorageClient } from "../utils/StorageClient";

// Placeholder images for products without uploaded images
export const PLACEHOLDER_IMAGES: Record<string, string> = {
  cake: "/assets/generated/product-cake1.dim_600x600.jpg",
  tigerNutJuice: "/assets/generated/product-tigernut1.dim_600x600.jpg",
  smallChops: "/assets/generated/product-smallchops1.dim_600x600.jpg",
  snacks: "/assets/generated/product-snacks1.dim_600x600.jpg",
  default: "/assets/generated/product-cake1.dim_600x600.jpg",
};

export function getPlaceholderImage(category?: string): string {
  if (!category) return PLACEHOLDER_IMAGES.default;
  return PLACEHOLDER_IMAGES[category] ?? PLACEHOLDER_IMAGES.default;
}

export async function getImageUrl(
  imageId: string,
  storageClient: StorageClient | null,
): Promise<string | null> {
  if (!imageId || !storageClient) return null;
  try {
    return await storageClient.getDirectURL(imageId);
  } catch {
    return null;
  }
}

export function formatNaira(amount: bigint | number): string {
  const num = typeof amount === "bigint" ? Number(amount) : amount;
  return `₦${num.toLocaleString("en-NG")}`;
}

export function formatDate(timestamp: bigint | number): string {
  const ms =
    typeof timestamp === "bigint" ? Number(timestamp) / 1_000_000 : timestamp;
  return new Date(ms).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function buildWhatsAppLink(
  phone: string,
  productName?: string,
  price?: bigint | number,
): string {
  if (!productName || price === undefined) {
    return `https://wa.me/${phone}`;
  }
  const priceStr = formatNaira(price);
  const text = `Hello, I want to order ${productName} for ${priceStr}.`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

export function createStorageClient(
  agent: HttpAgent,
  canisterId: string,
  storageGatewayUrl: string,
  projectId: string,
): StorageClient {
  return new StorageClient(
    "images",
    storageGatewayUrl,
    canisterId,
    projectId,
    agent,
  );
}

/**
 * Synchronously build a direct URL for a blob-stored image.
 * Mirrors StorageClient.getDirectURL but does not require an instantiated client.
 */
export function getStorageImageUrl(
  imageId: string,
  storageGatewayUrl: string,
  canisterId: string,
  projectId: string,
): string {
  return `${storageGatewayUrl}/v1/blob/?blob_hash=${encodeURIComponent(imageId)}&owner_id=${encodeURIComponent(canisterId)}&project_id=${encodeURIComponent(projectId)}`;
}
