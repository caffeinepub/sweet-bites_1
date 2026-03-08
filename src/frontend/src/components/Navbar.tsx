import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Link, useLocation } from "@tanstack/react-router";
import { Menu, ShoppingBag, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-border/60 shadow-xs">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link
          to="/"
          data-ocid="nav.home_link"
          className="flex items-center gap-2.5 hover:opacity-80 transition-opacity"
        >
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center shadow-md"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.80 0.14 80), oklch(0.65 0.16 68))",
            }}
          >
            <ShoppingBag className="w-5 h-5 text-[oklch(0.15_0.02_50)]" />
          </div>
          <span
            className="font-handwriting text-2xl text-foreground"
            style={{ color: "oklch(0.45 0.12 68)" }}
          >
            Seifugha's Treat
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1">
          <Link
            to="/"
            data-ocid="nav.home_link"
            className={cn(
              "px-4 py-2 rounded-lg text-sm font-medium transition-colors",
              isActive("/")
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:text-foreground hover:bg-secondary",
            )}
          >
            Home
          </Link>
          <Link
            to="/admin"
            data-ocid="nav.admin_link"
            className={cn(
              "px-4 py-2 rounded-lg text-sm font-medium transition-colors",
              isActive("/admin") || isActive("/admin/login")
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:text-foreground hover:bg-secondary",
            )}
          >
            Admin
          </Link>
        </nav>

        {/* Mobile hamburger */}
        <Button
          data-ocid="nav.toggle"
          variant="ghost"
          size="icon"
          className="md:hidden touch-target rounded-xl"
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Toggle menu"
        >
          {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </Button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden border-t border-border/60 bg-white overflow-hidden"
          >
            <nav className="container mx-auto px-4 py-3 flex flex-col gap-1">
              <Link
                to="/"
                data-ocid="nav.home_link"
                onClick={() => setIsOpen(false)}
                className={cn(
                  "px-4 py-3 rounded-xl text-sm font-medium transition-colors touch-target",
                  isActive("/")
                    ? "bg-primary/10 text-primary"
                    : "text-foreground hover:bg-secondary",
                )}
              >
                Home
              </Link>
              <Link
                to="/admin"
                data-ocid="nav.admin_link"
                onClick={() => setIsOpen(false)}
                className={cn(
                  "px-4 py-3 rounded-xl text-sm font-medium transition-colors touch-target",
                  isActive("/admin") || isActive("/admin/login")
                    ? "bg-primary/10 text-primary"
                    : "text-foreground hover:bg-secondary",
                )}
              >
                Admin
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
