import { Heart, ShoppingBag } from "lucide-react";

export function Footer() {
  const year = new Date().getFullYear();
  const utmLink = `https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`;

  return (
    <footer className="mt-auto border-t border-border/60 bg-white py-8">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Brand */}
          <div className="flex items-center gap-2">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{
                background:
                  "linear-gradient(135deg, oklch(0.80 0.14 80), oklch(0.65 0.16 68))",
              }}
            >
              <ShoppingBag className="w-4 h-4 text-[oklch(0.15_0.02_50)]" />
            </div>
            <span
              className="font-handwriting text-2xl"
              style={{ color: "oklch(0.45 0.12 68)" }}
            >
              Seifugha's Treat
            </span>
          </div>

          {/* Description */}
          <p className="text-xs text-muted-foreground text-center">
            Fresh baked goods, tiger nut juice & snacks delivered to your door
          </p>

          {/* Attribution */}
          <p className="text-xs text-muted-foreground flex items-center gap-1">
            © {year}. Built with{" "}
            <Heart className="w-3.5 h-3.5 text-[oklch(0.65_0.16_25)] fill-current inline" />{" "}
            using{" "}
            <a
              href={utmLink}
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-foreground transition-colors"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
