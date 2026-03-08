import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { ProductCard, ProductCardSkeleton } from "@/components/ProductCard";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { loadConfig } from "@/config";
import { useAllPosts, useAllProducts } from "@/hooks/useQueries";
import { FILTER_TABS } from "@/lib/constants";
import { formatDate, getStorageImageUrl } from "@/lib/imageUtils";
import { useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useState } from "react";

export function HomePage() {
  const navigate = useNavigate();
  const [activeFilter, setActiveFilter] = useState("all");
  const { data: products, isLoading } = useAllProducts();
  const { data: posts } = useAllPosts();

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
        // non-fatal — image display will fall back to placeholders
      });
  }, []);

  const filteredProducts = useMemo(() => {
    if (!products || products.length === 0) return [];
    if (activeFilter === "all") return products;
    return products.filter((p) => p.category === activeFilter);
  }, [products, activeFilter]);

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="hero-gradient py-10 md:py-16 overflow-hidden">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <motion.div
              initial={{ opacity: 0, x: -24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
            >
              <span className="inline-block text-xs font-semibold tracking-widest uppercase text-[oklch(0.58_0.15_72)] mb-3">
                🍰 Fresh & Delicious
              </span>
              <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-foreground leading-tight mb-2">
                Taste the <span className="gold-text">Magic</span> of
              </h1>
              <p
                className="font-handwriting text-5xl md:text-6xl lg:text-7xl mb-4 leading-tight"
                style={{ color: "oklch(0.45 0.12 68)" }}
              >
                Seifugha's Treat
              </p>
              <p className="text-muted-foreground text-base md:text-lg leading-relaxed mb-6 max-w-md">
                Artisan cakes, refreshing tiger nut juice, crispy small chops,
                and irresistible snacks — made with love and delivered fresh.
              </p>
              <div className="flex flex-wrap gap-3">
                <a
                  href="#products"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm gold-gradient text-[oklch(0.15_0.02_50)] shadow-gold/30 shadow-md hover:opacity-90 transition-opacity"
                >
                  Shop Now
                </a>
                <a
                  href={`https://wa.me/${"2348000000000"}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm bg-white text-foreground border border-border shadow-xs hover:bg-secondary transition-colors"
                >
                  Contact Us
                </a>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.2, ease: "easeOut" }}
              className="hidden md:block"
            >
              <div className="relative">
                <div
                  className="absolute inset-0 rounded-3xl opacity-20 blur-2xl"
                  style={{ background: "oklch(0.75 0.14 78)" }}
                />
                <img
                  src="/assets/generated/hero-banner.dim_1200x500.jpg"
                  alt="Sweet Bites assortment"
                  className="relative w-full rounded-3xl object-cover shadow-xl"
                  style={{ maxHeight: "360px" }}
                />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Products Section */}
      <section id="products" className="py-10">
        <div className="container mx-auto px-4">
          {/* Category Filter */}
          <div className="mb-6">
            <Tabs value={activeFilter} onValueChange={setActiveFilter}>
              <TabsList
                className="w-full h-auto p-1.5 rounded-2xl gap-1 overflow-x-auto flex-nowrap justify-start bg-ash"
                style={{ scrollbarWidth: "none" }}
              >
                {FILTER_TABS.map((tab) => (
                  <TabsTrigger
                    key={tab.value}
                    value={tab.value}
                    data-ocid="home.category.tab"
                    className="rounded-xl px-4 py-2 text-sm font-medium whitespace-nowrap flex-shrink-0 data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-[oklch(0.58_0.15_72)] transition-all"
                  >
                    {tab.label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>

          {/* Results count */}
          <p className="text-sm text-muted-foreground mb-5">
            {isLoading
              ? "Loading products..."
              : `${filteredProducts.length} item${filteredProducts.length !== 1 ? "s" : ""}`}
          </p>

          {/* Product Grid */}
          <AnimatePresence mode="wait">
            {isLoading ? (
              <div
                key="loading"
                className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4"
                data-ocid="home.product.loading_state"
              >
                {(["s1", "s2", "s3", "s4", "s5", "s6"] as const).map((k, i) => (
                  <ProductCardSkeleton key={k} index={i + 1} />
                ))}
              </div>
            ) : filteredProducts.length === 0 ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                data-ocid="home.product.empty_state"
                className="text-center py-20"
              >
                <div className="text-5xl mb-4">🍰</div>
                <h3 className="font-display text-xl font-semibold text-foreground mb-2">
                  No products in this category
                </h3>
                <p className="text-muted-foreground text-sm">
                  Check back soon for new additions!
                </p>
              </motion.div>
            ) : (
              <motion.div
                key={activeFilter}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
                className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4"
              >
                {filteredProducts.map((product, i) => (
                  <ProductCard
                    key={product.id}
                    product={product as any}
                    index={i + 1}
                    onNavigate={(id) =>
                      navigate({ to: "/product/$id", params: { id } })
                    }
                    imageUrl={
                      product.imageId && storageConfig
                        ? getStorageImageUrl(
                            product.imageId,
                            storageConfig.storageGatewayUrl,
                            storageConfig.canisterId,
                            storageConfig.projectId,
                          )
                        : undefined
                    }
                  />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* Latest Updates Section */}
      {posts && posts.length > 0 && (
        <section data-ocid="home.updates.section" className="py-10 bg-ash/40">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="mb-6"
            >
              <span className="inline-block text-xs font-semibold tracking-widest uppercase text-[oklch(0.58_0.15_72)] mb-2">
                📢 From the Kitchen
              </span>
              <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground">
                Latest <span className="gold-text">Updates</span>
              </h2>
            </motion.div>

            {/* Horizontally scrollable on mobile, grid on desktop */}
            <div
              className="flex gap-4 overflow-x-auto pb-4 md:pb-0 md:grid md:grid-cols-2 lg:grid-cols-3 md:overflow-visible snap-x snap-mandatory md:snap-none"
              style={{ scrollbarWidth: "none" }}
            >
              {posts.map((post, i) => (
                <motion.article
                  key={post.id}
                  data-ocid={`home.post.item.${i + 1}`}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.07, duration: 0.4 }}
                  className="bg-card rounded-2xl card-shadow p-5 flex-shrink-0 w-72 md:w-auto snap-start md:snap-align-none"
                >
                  <h3 className="font-semibold text-base text-foreground mb-2 leading-snug">
                    {post.title}
                  </h3>
                  <p className="text-xs text-muted-foreground mb-3">
                    {post.author} · {formatDate(post.createdAt)}
                  </p>
                  <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">
                    {post.content}
                  </p>
                </motion.article>
              ))}
            </div>
          </div>
        </section>
      )}

      <FloatingWhatsApp />
    </div>
  );
}
