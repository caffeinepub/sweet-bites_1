import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAdminAuth } from "@/hooks/useAdminAuth";
import { useNavigate } from "@tanstack/react-router";
import { AlertCircle, Eye, EyeOff, ShoppingBag } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";

export function AdminLoginPage() {
  const navigate = useNavigate();
  const { isAuthenticated, login } = useAdminAuth();

  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated()) {
      navigate({ to: "/admin" });
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = () => {
    const success = login(password);
    if (success) {
      navigate({ to: "/admin" });
    } else {
      setError(true);
      setPassword("");
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSubmit();
    }
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPassword(e.target.value);
    if (error) setError(false);
  };

  return (
    <div className="min-h-screen hero-gradient flex items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-sm"
      >
        {/* Card */}
        <div className="bg-card rounded-3xl p-8 card-shadow">
          {/* Header */}
          <div className="text-center mb-8">
            <div
              className="w-16 h-16 rounded-2xl mx-auto flex items-center justify-center mb-4 shadow-lg"
              style={{
                background:
                  "linear-gradient(135deg, oklch(0.80 0.14 80), oklch(0.65 0.16 68))",
                boxShadow: "0 8px 24px oklch(0.65 0.15 75 / 0.3)",
              }}
            >
              <ShoppingBag className="w-8 h-8 text-[oklch(0.15_0.02_50)]" />
            </div>
            <h1
              className="font-handwriting text-3xl mb-1"
              style={{ color: "oklch(0.45 0.12 68)" }}
            >
              Seifugha's Treat
            </h1>
            <p className="text-sm text-muted-foreground font-medium">
              Admin Login
            </p>
          </div>

          {/* Form */}
          <div className="space-y-4">
            {/* Password field */}
            <div className="space-y-1.5">
              <label
                htmlFor="admin-password"
                className="text-sm font-medium text-foreground block"
              >
                Password
              </label>
              <div className="relative">
                <Input
                  ref={inputRef}
                  id="admin-password"
                  data-ocid="admin.login.input"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={handlePasswordChange}
                  onKeyDown={handleKeyDown}
                  placeholder="Enter admin password"
                  className="h-12 rounded-xl pr-12 text-sm"
                  autoComplete="current-password"
                  autoFocus
                />
                <button
                  type="button"
                  data-ocid="admin.login.toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors p-1 rounded-lg"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Error message */}
            {error && (
              <motion.div
                data-ocid="admin.login.error_state"
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className="flex items-start gap-3 bg-destructive/10 rounded-xl p-3.5"
              >
                <AlertCircle className="w-4 h-4 text-destructive shrink-0 mt-0.5" />
                <p className="text-xs text-destructive leading-relaxed font-medium">
                  Incorrect password. Access denied.
                </p>
              </motion.div>
            )}

            {/* Login button */}
            <Button
              data-ocid="admin.login_button"
              onClick={handleSubmit}
              disabled={!password.trim()}
              className="w-full h-12 rounded-xl gold-gradient text-[oklch(0.15_0.02_50)] border-0 font-semibold hover:opacity-90 transition-opacity text-sm"
            >
              Login
            </Button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
