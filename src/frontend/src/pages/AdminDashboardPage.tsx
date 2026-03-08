import { StarRating } from "@/components/StarRating";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { loadConfig } from "@/config";
import { useAdminAuth } from "@/hooks/useAdminAuth";
import { useInternetIdentity } from "@/hooks/useInternetIdentity";
import {
  useAllPosts,
  useAllProducts,
  useAllReviews,
  useCreatePost,
  useCreateProduct,
  useDeletePost,
  useDeleteProduct,
  useDeleteReview,
  useUpdatePost,
  useUpdateProduct,
} from "@/hooks/useQueries";
import { CATEGORY_LABELS, CATEGORY_OPTIONS } from "@/lib/constants";
import {
  createStorageClient,
  formatDate,
  formatNaira,
  getPlaceholderImage,
  getStorageImageUrl,
} from "@/lib/imageUtils";
import { HttpAgent } from "@icp-sdk/core/agent";
import { useNavigate } from "@tanstack/react-router";
import {
  AlertCircle,
  Edit2,
  FileText,
  KeyRound,
  Loader2,
  LogOut,
  Package,
  Plus,
  Star,
  Trash2,
  Upload,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import type { Category, Post, Product } from "../backend.d";

type ProductFormData = {
  name: string;
  category: string;
  price: string;
  description: string;
  imagePreview: string;
  imageFile: File | null;
};

const EMPTY_FORM: ProductFormData = {
  name: "",
  category: "",
  price: "",
  description: "",
  imagePreview: "",
  imageFile: null,
};

type PostFormData = {
  title: string;
  author: string;
  content: string;
};

const EMPTY_POST_FORM: PostFormData = {
  title: "",
  author: "Admin",
  content: "",
};

export function AdminDashboardPage() {
  const navigate = useNavigate();
  const { isAuthenticated, logout } = useAdminAuth();
  const { identity, login: iiLogin, isLoggingIn } = useInternetIdentity();

  const { data: products, isLoading: productsLoading } = useAllProducts();
  const { data: reviews, isLoading: reviewsLoading } = useAllReviews();
  const { data: posts, isLoading: postsLoading } = useAllPosts();

  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const deleteProduct = useDeleteProduct();
  const deleteReview = useDeleteReview();
  const createPost = useCreatePost();
  const updatePost = useUpdatePost();
  const deletePost = useDeletePost();

  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deleteProductId, setDeleteProductId] = useState<string | null>(null);
  const [deleteReviewData, setDeleteReviewData] = useState<{
    productId: string;
    reviewId: string;
  } | null>(null);

  const [formData, setFormData] = useState<ProductFormData>(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Storage config state (loaded async once)
  const [storageConfig, setStorageConfig] = useState<{
    storageGatewayUrl: string;
    canisterId: string;
    projectId: string;
  } | null>(null);

  // Post state
  const [postModalOpen, setPostModalOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [deletePostId, setDeletePostId] = useState<string | null>(null);
  const [postFormData, setPostFormData] =
    useState<PostFormData>(EMPTY_POST_FORM);
  const [postFormErrors, setPostFormErrors] = useState<Record<string, string>>(
    {},
  );

  // Redirect if not password-authenticated
  useEffect(() => {
    if (!isAuthenticated()) {
      navigate({ to: "/admin/login" });
    }
  }, [isAuthenticated, navigate]);

  // Load storage config once on mount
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
        // non-fatal — image display will fall back to placeholders
      });
  }, []);

  const openAddModal = () => {
    setEditingProduct(null);
    setFormData(EMPTY_FORM);
    setFormErrors({});
    setProductModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    const imagePreview =
      product.imageId && storageConfig
        ? getStorageImageUrl(
            product.imageId,
            storageConfig.storageGatewayUrl,
            storageConfig.canisterId,
            storageConfig.projectId,
          )
        : getPlaceholderImage(product.category);
    setFormData({
      name: product.name,
      category: product.category,
      price: String(Number(product.price)),
      description: product.description,
      imagePreview,
      imageFile: null,
    });
    setFormErrors({});
    setProductModalOpen(true);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setFormData((prev) => ({
        ...prev,
        imageFile: file,
        imagePreview: ev.target?.result as string,
      }));
    };
    reader.readAsDataURL(file);
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!formData.name.trim()) errors.name = "Product name is required";
    if (!formData.category) errors.category = "Category is required";
    if (
      !formData.price ||
      Number.isNaN(Number(formData.price)) ||
      Number(formData.price) <= 0
    ) {
      errors.price = "Valid price is required";
    }
    if (!formData.description.trim())
      errors.description = "Description is required";
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSaveProduct = async () => {
    if (!validateForm()) return;

    // Require Internet Identity to write to the backend
    if (!identity) {
      toast.error(
        "You must be signed in with Internet Identity to manage products. Please log out and log in again.",
      );
      return;
    }

    let imageId = editingProduct?.imageId ?? "";

    // Upload new image if one was selected
    if (formData.imageFile) {
      if (!storageConfig) {
        toast.error("Storage configuration is not ready. Please try again.");
        return;
      }
      try {
        setIsUploading(true);
        setUploadProgress(0);
        const cfg = await loadConfig();
        const agent = await HttpAgent.create({
          host: cfg.backend_host,
          identity,
        });
        const storageClient = createStorageClient(
          agent,
          storageConfig.canisterId,
          storageConfig.storageGatewayUrl,
          storageConfig.projectId,
        );
        const fileBytes = new Uint8Array(
          await formData.imageFile.arrayBuffer(),
        );
        const { hash } = await storageClient.putFile(fileBytes, (pct) =>
          setUploadProgress(pct),
        );
        imageId = hash;
      } catch (err) {
        console.error("Image upload failed:", err);
        const msg = err instanceof Error ? err.message : String(err);
        toast.error(`Image upload failed: ${msg}`);
        setIsUploading(false);
        return;
      } finally {
        setIsUploading(false);
        setUploadProgress(0);
      }
    }

    const productData: Product = {
      id: editingProduct?.id ?? crypto.randomUUID(),
      name: formData.name.trim(),
      category: formData.category as Category,
      price: BigInt(Math.round(Number(formData.price))),
      description: formData.description.trim(),
      imageId,
      createdAt: editingProduct?.createdAt ?? BigInt(Date.now() * 1_000_000),
    };

    try {
      if (editingProduct) {
        await updateProduct.mutateAsync(productData);
        toast.success("Product updated successfully!");
      } else {
        await createProduct.mutateAsync(productData);
        toast.success("Product added successfully!");
      }
      setProductModalOpen(false);
      setFormData(EMPTY_FORM);
    } catch (err) {
      console.error(err);
      const msg = err instanceof Error ? err.message : String(err);
      if (
        msg.toLowerCase().includes("unauthorized") ||
        msg.toLowerCase().includes("only admins")
      ) {
        toast.error(
          "You must be signed in with Internet Identity to manage products. Please log out and sign in again.",
        );
      } else if (msg.toLowerCase().includes("already exists")) {
        toast.error("A product with this ID already exists.");
      } else if (msg.toLowerCase().includes("not found")) {
        toast.error("Product not found. It may have been deleted.");
      } else {
        toast.error(`Failed to save product: ${msg}`);
      }
    }
  };

  const handleDeleteProduct = async () => {
    if (!deleteProductId) return;
    try {
      await deleteProduct.mutateAsync(deleteProductId);
      toast.success("Product deleted successfully!");
      setDeleteProductId(null);
    } catch (err) {
      toast.error("Failed to delete product.");
      console.error(err);
    }
  };

  const handleDeleteReview = async () => {
    if (!deleteReviewData) return;
    try {
      await deleteReview.mutateAsync(deleteReviewData);
      toast.success("Review deleted.");
      setDeleteReviewData(null);
    } catch (err) {
      toast.error("Failed to delete review.");
      console.error(err);
    }
  };

  const handleLogout = () => {
    logout();
    navigate({ to: "/admin/login" });
  };

  const openAddPostModal = () => {
    setEditingPost(null);
    setPostFormData(EMPTY_POST_FORM);
    setPostFormErrors({});
    setPostModalOpen(true);
  };

  const openEditPostModal = (post: Post) => {
    setEditingPost(post);
    setPostFormData({
      title: post.title,
      author: post.author,
      content: post.content,
    });
    setPostFormErrors({});
    setPostModalOpen(true);
  };

  const validatePostForm = () => {
    const errors: Record<string, string> = {};
    if (!postFormData.title.trim()) errors.title = "Title is required";
    if (!postFormData.content.trim()) errors.content = "Content is required";
    setPostFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSavePost = async () => {
    if (!validatePostForm()) return;
    const now = BigInt(Date.now() * 1_000_000);
    const postData: Post = {
      id: editingPost?.id ?? crypto.randomUUID(),
      title: postFormData.title.trim(),
      author: postFormData.author.trim() || "Admin",
      content: postFormData.content.trim(),
      imageId: "",
      createdAt: editingPost?.createdAt ?? now,
      updatedAt: now,
    };
    try {
      if (editingPost) {
        await updatePost.mutateAsync(postData);
        toast.success("Post updated successfully!");
      } else {
        await createPost.mutateAsync(postData);
        toast.success("Post published successfully!");
      }
      setPostModalOpen(false);
      setPostFormData(EMPTY_POST_FORM);
    } catch (err) {
      toast.error("Failed to save post. Please try again.");
      console.error(err);
    }
  };

  const handleDeletePost = async () => {
    if (!deletePostId) return;
    try {
      await deletePost.mutateAsync(deletePostId);
      toast.success("Post deleted successfully!");
      setDeletePostId(null);
    } catch (err) {
      toast.error("Failed to delete post.");
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Internet Identity auth banner */}
      {!identity && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          data-ocid="admin.ii_banner.panel"
          className="bg-amber-50 border-b border-amber-200 px-4 py-3"
        >
          <div className="container mx-auto flex flex-col sm:flex-row items-start sm:items-center gap-3">
            <div className="flex items-start gap-2 flex-1">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <p className="text-sm text-amber-800 leading-snug">
                <span className="font-semibold">
                  Sign in with Internet Identity
                </span>{" "}
                to add, edit, or delete products. Products cannot be saved
                without it.
              </p>
            </div>
            <Button
              data-ocid="admin.ii_banner.button"
              size="sm"
              onClick={() => iiLogin()}
              disabled={isLoggingIn}
              className="shrink-0 rounded-xl gold-gradient text-[oklch(0.15_0.02_50)] border-0 font-semibold hover:opacity-90 transition-opacity text-xs h-9"
            >
              {isLoggingIn ? (
                <>
                  <Loader2 className="w-3 h-3 mr-1.5 animate-spin" />
                  Signing in…
                </>
              ) : (
                <>
                  <KeyRound className="w-3 h-3 mr-1.5" />
                  Sign in with Internet Identity
                </>
              )}
            </Button>
          </div>
        </motion.div>
      )}

      {/* Admin Header */}
      <div className="bg-card border-b border-border/60 shadow-xs">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="font-display font-bold text-xl text-foreground">
              Admin Dashboard
            </h1>
            <p className="text-xs text-muted-foreground">
              Sweet Bites Management
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            className="gap-2 text-muted-foreground hover:text-foreground rounded-xl"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Sign Out</span>
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-6">
        <Tabs defaultValue="products">
          <TabsList className="w-full h-auto p-1.5 rounded-2xl gap-1 bg-ash mb-6">
            <TabsTrigger
              value="products"
              data-ocid="admin.products.tab"
              className="flex-1 rounded-xl py-2.5 text-sm font-medium data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-[oklch(0.58_0.15_72)]"
            >
              <Package className="w-4 h-4 mr-2" />
              Products
            </TabsTrigger>
            <TabsTrigger
              value="reviews"
              data-ocid="admin.reviews.tab"
              className="flex-1 rounded-xl py-2.5 text-sm font-medium data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-[oklch(0.58_0.15_72)]"
            >
              <Star className="w-4 h-4 mr-2" />
              Reviews
              {reviews && reviews.length > 0 && (
                <Badge variant="secondary" className="ml-2 text-xs">
                  {reviews.length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger
              value="posts"
              data-ocid="admin.posts.tab"
              className="flex-1 rounded-xl py-2.5 text-sm font-medium data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-[oklch(0.58_0.15_72)]"
            >
              <FileText className="w-4 h-4 mr-2" />
              Posts
              {posts && posts.length > 0 && (
                <Badge variant="secondary" className="ml-2 text-xs">
                  {posts.length}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>

          {/* Products Tab */}
          <TabsContent value="products">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-foreground">
                {productsLoading
                  ? "Loading..."
                  : `${products?.length ?? 0} Products`}
              </h2>
              <Button
                data-ocid="admin.add_product.button"
                onClick={openAddModal}
                className="gap-2 rounded-xl gold-gradient text-[oklch(0.15_0.02_50)] border-0 font-semibold hover:opacity-90 transition-opacity text-sm h-10"
              >
                <Plus className="w-4 h-4" />
                Add Product
              </Button>
            </div>

            {productsLoading ? (
              <div
                data-ocid="admin.products.loading_state"
                className="space-y-3"
              >
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="bg-card rounded-2xl p-4 card-shadow flex items-center gap-3 animate-pulse"
                  >
                    <Skeleton className="w-16 h-16 rounded-xl flex-shrink-0" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-1/2" />
                      <Skeleton className="h-3 w-1/3" />
                    </div>
                  </div>
                ))}
              </div>
            ) : !products || products.length === 0 ? (
              <div
                data-ocid="admin.products.empty_state"
                className="bg-card rounded-2xl p-10 card-shadow text-center"
              >
                <Package className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
                <p className="font-semibold text-foreground mb-1">
                  No products yet
                </p>
                <p className="text-sm text-muted-foreground mb-4">
                  Add your first product to get started.
                </p>
                <Button
                  onClick={openAddModal}
                  className="gold-gradient text-[oklch(0.15_0.02_50)] border-0 rounded-xl font-semibold hover:opacity-90"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Product
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {products.map((product, i) => (
                  <motion.div
                    key={product.id}
                    data-ocid={`admin.product.item.${i + 1}`}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className="bg-card rounded-2xl p-4 card-shadow flex items-center gap-4"
                  >
                    <img
                      src={
                        product.imageId && storageConfig
                          ? getStorageImageUrl(
                              product.imageId,
                              storageConfig.storageGatewayUrl,
                              storageConfig.canisterId,
                              storageConfig.projectId,
                            )
                          : getPlaceholderImage(product.category)
                      }
                      alt={product.name}
                      className="w-14 h-14 rounded-xl object-cover flex-shrink-0"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src =
                          getPlaceholderImage(product.category);
                      }}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm text-foreground truncate">
                        {product.name}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="secondary" className="text-xs">
                          {CATEGORY_LABELS[product.category] ??
                            product.category}
                        </Badge>
                        <span className="text-xs font-medium text-[oklch(0.58_0.15_72)]">
                          {formatNaira(product.price)}
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-2 flex-shrink-0">
                      <Button
                        data-ocid={`admin.product.edit_button.${i + 1}`}
                        variant="ghost"
                        size="icon"
                        onClick={() => openEditModal(product)}
                        className="w-9 h-9 rounded-xl text-muted-foreground hover:text-foreground hover:bg-secondary"
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button
                        data-ocid={`admin.product.delete_button.${i + 1}`}
                        variant="ghost"
                        size="icon"
                        onClick={() => setDeleteProductId(product.id)}
                        className="w-9 h-9 rounded-xl text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Reviews Tab */}
          <TabsContent value="reviews">
            <h2 className="font-semibold text-foreground mb-4">
              {reviewsLoading
                ? "Loading..."
                : `${reviews?.length ?? 0} Reviews`}
            </h2>

            {reviewsLoading ? (
              <div
                data-ocid="admin.reviews.loading_state"
                className="space-y-3"
              >
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="bg-card rounded-2xl p-4 card-shadow space-y-2 animate-pulse"
                  >
                    <Skeleton className="h-4 w-1/3" />
                    <Skeleton className="h-3 w-full" />
                  </div>
                ))}
              </div>
            ) : !reviews || reviews.length === 0 ? (
              <div
                data-ocid="admin.reviews.empty_state"
                className="bg-card rounded-2xl p-10 card-shadow text-center"
              >
                <Star className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
                <p className="font-semibold text-foreground mb-1">
                  No reviews yet
                </p>
                <p className="text-sm text-muted-foreground">
                  Customer reviews will appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {reviews.map((review, i) => {
                  const product = products?.find(
                    (p) => p.id === review.productId,
                  );
                  return (
                    <motion.div
                      key={review.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.04 }}
                      className="bg-card rounded-2xl p-4 card-shadow"
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <p className="font-semibold text-sm text-foreground">
                              {review.customerName}
                            </p>
                            <StarRating
                              rating={Number(review.rating)}
                              size="sm"
                            />
                            <span className="text-xs text-muted-foreground">
                              {formatDate(review.createdAt)}
                            </span>
                          </div>
                          {product && (
                            <p className="text-xs text-[oklch(0.65_0.15_75)] mb-1">
                              {product.name}
                            </p>
                          )}
                          <p className="text-sm text-muted-foreground leading-relaxed">
                            {review.comment}
                          </p>
                        </div>
                        <Button
                          data-ocid={`admin.review.delete_button.${i + 1}`}
                          variant="ghost"
                          size="icon"
                          onClick={() =>
                            setDeleteReviewData({
                              productId: review.productId,
                              reviewId: review.id,
                            })
                          }
                          className="w-9 h-9 rounded-xl flex-shrink-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </TabsContent>

          {/* Posts Tab */}
          <TabsContent value="posts">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-foreground">
                {postsLoading ? "Loading..." : `${posts?.length ?? 0} Posts`}
              </h2>
              <Button
                data-ocid="admin.add_post.button"
                onClick={openAddPostModal}
                className="gap-2 rounded-xl gold-gradient text-[oklch(0.15_0.02_50)] border-0 font-semibold hover:opacity-90 transition-opacity text-sm h-10"
              >
                <Plus className="w-4 h-4" />
                New Post
              </Button>
            </div>

            {postsLoading ? (
              <div data-ocid="admin.posts.loading_state" className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="bg-card rounded-2xl p-4 card-shadow space-y-2 animate-pulse"
                  >
                    <Skeleton className="h-4 w-1/2" />
                    <Skeleton className="h-3 w-full" />
                    <Skeleton className="h-3 w-3/4" />
                  </div>
                ))}
              </div>
            ) : !posts || posts.length === 0 ? (
              <div
                data-ocid="admin.posts.empty_state"
                className="bg-card rounded-2xl p-10 card-shadow text-center"
              >
                <FileText className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
                <p className="font-semibold text-foreground mb-1">
                  No posts yet
                </p>
                <p className="text-sm text-muted-foreground mb-4">
                  Publish your first update to keep customers informed.
                </p>
                <Button
                  onClick={openAddPostModal}
                  className="gold-gradient text-[oklch(0.15_0.02_50)] border-0 rounded-xl font-semibold hover:opacity-90"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  New Post
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {posts.map((post, i) => (
                  <motion.div
                    key={post.id}
                    data-ocid={`admin.post.item.${i + 1}`}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className="bg-card rounded-2xl p-4 card-shadow"
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm text-foreground mb-1 truncate">
                          {post.title}
                        </p>
                        <p className="text-xs text-muted-foreground mb-2">
                          {post.author} · {formatDate(post.createdAt)}
                        </p>
                        <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2">
                          {post.content}
                        </p>
                      </div>
                      <div className="flex gap-2 flex-shrink-0">
                        <Button
                          data-ocid={`admin.post.edit_button.${i + 1}`}
                          variant="ghost"
                          size="icon"
                          onClick={() => openEditPostModal(post)}
                          className="w-9 h-9 rounded-xl text-muted-foreground hover:text-foreground hover:bg-secondary"
                        >
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button
                          data-ocid={`admin.post.delete_button.${i + 1}`}
                          variant="ghost"
                          size="icon"
                          onClick={() => setDeletePostId(post.id)}
                          className="w-9 h-9 rounded-xl text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Add/Edit Post Modal */}
      <Dialog open={postModalOpen} onOpenChange={setPostModalOpen}>
        <DialogContent
          data-ocid="admin.post.modal"
          className="rounded-2xl max-w-md w-[calc(100vw-2rem)] mx-auto max-h-[90vh] overflow-y-auto"
        >
          <DialogHeader>
            <DialogTitle className="font-display text-lg">
              {editingPost ? "Edit Post" : "New Post"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-2">
            {/* Title */}
            <div>
              <Label
                htmlFor="post-title"
                className="text-sm font-medium mb-1.5 block"
              >
                Title *
              </Label>
              <Input
                id="post-title"
                data-ocid="admin.post_form.input"
                value={postFormData.title}
                onChange={(e) =>
                  setPostFormData((prev) => ({
                    ...prev,
                    title: e.target.value,
                  }))
                }
                placeholder="e.g. New flavours available this weekend!"
                className="rounded-xl h-11"
              />
              {postFormErrors.title && (
                <p className="text-xs text-destructive mt-1">
                  {postFormErrors.title}
                </p>
              )}
            </div>

            {/* Author */}
            <div>
              <Label
                htmlFor="post-author"
                className="text-sm font-medium mb-1.5 block"
              >
                Author
              </Label>
              <Input
                id="post-author"
                data-ocid="admin.post_form_author.input"
                value={postFormData.author}
                onChange={(e) =>
                  setPostFormData((prev) => ({
                    ...prev,
                    author: e.target.value,
                  }))
                }
                placeholder="Admin"
                className="rounded-xl h-11"
              />
            </div>

            {/* Content */}
            <div>
              <Label
                htmlFor="post-content"
                className="text-sm font-medium mb-1.5 block"
              >
                Content *
              </Label>
              <Textarea
                id="post-content"
                data-ocid="admin.post_form.textarea"
                value={postFormData.content}
                onChange={(e) =>
                  setPostFormData((prev) => ({
                    ...prev,
                    content: e.target.value,
                  }))
                }
                placeholder="Write your update or announcement here..."
                rows={6}
                className="rounded-xl resize-none"
              />
              {postFormErrors.content && (
                <p className="text-xs text-destructive mt-1">
                  {postFormErrors.content}
                </p>
              )}
            </div>
          </div>

          <DialogFooter className="gap-2 flex-col sm:flex-row">
            <Button
              variant="outline"
              onClick={() => setPostModalOpen(false)}
              className="rounded-xl flex-1"
            >
              Cancel
            </Button>
            <Button
              data-ocid="admin.post_form.submit_button"
              onClick={handleSavePost}
              disabled={createPost.isPending || updatePost.isPending}
              className="rounded-xl flex-1 gold-gradient text-[oklch(0.15_0.02_50)] border-0 font-semibold hover:opacity-90 transition-opacity"
            >
              {createPost.isPending || updatePost.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : editingPost ? (
                "Save Changes"
              ) : (
                "Publish Post"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Post Confirmation */}
      <AlertDialog
        open={!!deletePostId}
        onOpenChange={(open) => !open && setDeletePostId(null)}
      >
        <AlertDialogContent
          data-ocid="admin.delete_post.dialog"
          className="rounded-2xl max-w-sm w-[calc(100vw-2rem)] mx-auto"
        >
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display">
              Delete Post?
            </AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. The post will be permanently
              removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2 flex-col sm:flex-row">
            <AlertDialogCancel
              data-ocid="admin.delete_post.cancel_button"
              className="rounded-xl flex-1"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              data-ocid="admin.delete_post.confirm_button"
              onClick={handleDeletePost}
              disabled={deletePost.isPending}
              className="rounded-xl flex-1 bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deletePost.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                "Delete"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Add/Edit Product Modal */}
      <Dialog open={productModalOpen} onOpenChange={setProductModalOpen}>
        <DialogContent
          data-ocid="admin.product.modal"
          className="rounded-2xl max-w-md w-[calc(100vw-2rem)] mx-auto max-h-[90vh] overflow-y-auto"
        >
          <DialogHeader>
            <DialogTitle className="font-display text-lg">
              {editingProduct ? "Edit Product" : "Add New Product"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-2">
            {/* Image Upload */}
            <div>
              <Label className="text-sm font-medium mb-2 block">
                Product Image
              </Label>
              <button
                type="button"
                data-ocid="admin.product_form.dropzone"
                onClick={() => !isUploading && fileInputRef.current?.click()}
                disabled={isUploading}
                className="relative w-full aspect-video rounded-xl border-2 border-dashed border-border hover:border-primary/50 cursor-pointer transition-colors overflow-hidden bg-secondary/30 disabled:cursor-not-allowed disabled:opacity-80"
              >
                {formData.imagePreview ? (
                  <img
                    src={formData.imagePreview}
                    alt="Preview"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).style.display =
                        "none";
                    }}
                  />
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
                    <Upload className="w-6 h-6 text-muted-foreground" />
                    <p className="text-xs text-muted-foreground">
                      Click to upload image
                    </p>
                  </div>
                )}
                {/* Upload overlay with progress */}
                {isUploading && (
                  <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center gap-3 px-6">
                    <Loader2 className="w-7 h-7 text-white animate-spin" />
                    <p className="text-xs text-white font-medium">
                      Uploading image… {uploadProgress}%
                    </p>
                    <Progress
                      value={uploadProgress}
                      className="w-full h-1.5 bg-white/30"
                    />
                  </div>
                )}
              </button>
              <input
                ref={fileInputRef}
                data-ocid="admin.product_form.upload_button"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileChange}
              />
            </div>

            {/* Name */}
            <div>
              <Label
                htmlFor="product-name"
                className="text-sm font-medium mb-1.5 block"
              >
                Product Name *
              </Label>
              <Input
                id="product-name"
                data-ocid="admin.product_form.input"
                value={formData.name}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, name: e.target.value }))
                }
                placeholder="e.g. Chocolate Birthday Cake"
                className="rounded-xl h-11"
              />
              {formErrors.name && (
                <p className="text-xs text-destructive mt-1">
                  {formErrors.name}
                </p>
              )}
            </div>

            {/* Category */}
            <div>
              <Label
                htmlFor="product-category"
                className="text-sm font-medium mb-1.5 block"
              >
                Category *
              </Label>
              <Select
                value={formData.category}
                onValueChange={(val) =>
                  setFormData((prev) => ({ ...prev, category: val }))
                }
              >
                <SelectTrigger
                  id="product-category"
                  data-ocid="admin.product_form.select"
                  className="rounded-xl h-11"
                >
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  {CATEGORY_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {formErrors.category && (
                <p className="text-xs text-destructive mt-1">
                  {formErrors.category}
                </p>
              )}
            </div>

            {/* Price */}
            <div>
              <Label
                htmlFor="product-price"
                className="text-sm font-medium mb-1.5 block"
              >
                Price (₦) *
              </Label>
              <Input
                id="product-price"
                type="number"
                value={formData.price}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, price: e.target.value }))
                }
                placeholder="e.g. 5000"
                min="0"
                className="rounded-xl h-11"
              />
              {formErrors.price && (
                <p className="text-xs text-destructive mt-1">
                  {formErrors.price}
                </p>
              )}
            </div>

            {/* Description */}
            <div>
              <Label
                htmlFor="product-desc"
                className="text-sm font-medium mb-1.5 block"
              >
                Description *
              </Label>
              <Textarea
                id="product-desc"
                data-ocid="admin.product_form.textarea"
                value={formData.description}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    description: e.target.value,
                  }))
                }
                placeholder="Describe your product..."
                rows={3}
                className="rounded-xl resize-none"
              />
              {formErrors.description && (
                <p className="text-xs text-destructive mt-1">
                  {formErrors.description}
                </p>
              )}
            </div>
          </div>

          <DialogFooter className="gap-2 flex-col sm:flex-row">
            <Button
              variant="outline"
              onClick={() => setProductModalOpen(false)}
              className="rounded-xl flex-1"
            >
              Cancel
            </Button>
            <Button
              data-ocid="admin.product_form.submit_button"
              onClick={handleSaveProduct}
              disabled={
                createProduct.isPending ||
                updateProduct.isPending ||
                isUploading
              }
              className="rounded-xl flex-1 gold-gradient text-[oklch(0.15_0.02_50)] border-0 font-semibold hover:opacity-90 transition-opacity"
            >
              {isUploading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Uploading…
                </>
              ) : createProduct.isPending || updateProduct.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving…
                </>
              ) : editingProduct ? (
                "Save Changes"
              ) : (
                "Add Product"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Product Confirmation */}
      <AlertDialog
        open={!!deleteProductId}
        onOpenChange={(open) => !open && setDeleteProductId(null)}
      >
        <AlertDialogContent
          data-ocid="admin.delete.dialog"
          className="rounded-2xl max-w-sm w-[calc(100vw-2rem)] mx-auto"
        >
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display">
              Delete Product?
            </AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. The product will be permanently
              removed from your shop.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2 flex-col sm:flex-row">
            <AlertDialogCancel
              data-ocid="admin.delete.cancel_button"
              className="rounded-xl flex-1"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              data-ocid="admin.delete.confirm_button"
              onClick={handleDeleteProduct}
              disabled={deleteProduct.isPending}
              className="rounded-xl flex-1 bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteProduct.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                "Delete"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Review Confirmation */}
      <AlertDialog
        open={!!deleteReviewData}
        onOpenChange={(open) => !open && setDeleteReviewData(null)}
      >
        <AlertDialogContent
          data-ocid="admin.delete_review.dialog"
          className="rounded-2xl max-w-sm w-[calc(100vw-2rem)] mx-auto"
        >
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display">
              Delete Review?
            </AlertDialogTitle>
            <AlertDialogDescription>
              This review will be permanently removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2 flex-col sm:flex-row">
            <AlertDialogCancel
              data-ocid="admin.delete.cancel_button"
              className="rounded-xl flex-1"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              data-ocid="admin.delete.confirm_button"
              onClick={handleDeleteReview}
              disabled={deleteReview.isPending}
              className="rounded-xl flex-1 bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteReview.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                "Delete"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
