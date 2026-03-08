import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAdminAuth } from "@/hooks/useAdminAuth";
import { useInternetIdentity } from "@/hooks/useInternetIdentity";
import { useNavigate } from "@tanstack/react-router";
import {
  AlertCircle,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  ShoppingBag,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";

type LoginStep = "password" | "identity";

export function AdminLoginPage() {
  const navigate = useNavigate();
  const { isAuthenticated, login } = useAdminAuth();
  const {
    login: iiLogin,
    isLoggingIn,
    isLoginSuccess,
    isLoginError,
  } = useInternetIdentity();

  const [step, setStep] = useState<LoginStep>("password");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Redirect if already fully authenticated (password session + II)
  useEffect(() => {
    if (isAuthenticated()) {
      navigate({ to: "/admin" });
    }
  }, [isAuthenticated, navigate]);

  // Once II login succeeds, go to dashboard
  useEffect(() => {
    if (isLoginSuccess && step === "identity") {
      navigate({ to: "/admin" });
    }
  }, [isLoginSuccess, step, navigate]);

  const handlePasswordSubmit = () => {
    const success = login(password);
    if (success) {
      setStep("identity");
    } else {
      setError(true);
      setPassword("");
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") handlePasswordSubmit();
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

          {/* Step indicator */}
          <div className="flex items-center gap-2 mb-6">
            <div
              className={`flex-1 h-1.5 rounded-full transition-all duration-300 ${step === "password" ? "bg-[oklch(0.75_0.14_75)]" : "bg-[oklch(0.75_0.14_75)]"}`}
            />
            <div
              className={`flex-1 h-1.5 rounded-full transition-all duration-300 ${step === "identity" ? "bg-[oklch(0.75_0.14_75)]" : "bg-muted"}`}
            />
          </div>

          <AnimatePresence mode="wait">
            {/* ── Step 1: Password ─────────────────── */}
            {step === "password" && (
              <motion.div
                key="password-step"
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.25 }}
                className="space-y-4"
              >
                <p className="text-xs text-muted-foreground text-center mb-2">
                  Step 1 of 2 — Enter your admin password
                </p>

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
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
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

                {/* Continue button */}
                <Button
                  data-ocid="admin.login_button"
                  onClick={handlePasswordSubmit}
                  disabled={!password.trim()}
                  className="w-full h-12 rounded-xl gold-gradient text-[oklch(0.15_0.02_50)] border-0 font-semibold hover:opacity-90 transition-opacity text-sm"
                >
                  Continue
                </Button>
              </motion.div>
            )}

            {/* ── Step 2: Internet Identity ─────────── */}
            {step === "identity" && (
              <motion.div
                key="identity-step"
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 16 }}
                transition={{ duration: 0.25 }}
                className="space-y-4"
              >
                <p className="text-xs text-muted-foreground text-center mb-2">
                  Step 2 of 2 — Sign in with Internet Identity
                </p>

                <div className="bg-secondary/60 rounded-2xl p-4 space-y-2">
                  <div className="flex items-start gap-3">
                    <KeyRound className="w-5 h-5 text-[oklch(0.58_0.15_72)] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-semibold text-foreground leading-snug mb-1">
                        One more step required
                      </p>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        Sign in with Internet Identity so products and updates
                        can be saved to the database. This is required for all
                        write operations.
                      </p>
                    </div>
                  </div>
                </div>

                {/* II Login error */}
                {isLoginError && (
                  <motion.div
                    data-ocid="admin.ii_login.error_state"
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className="flex items-start gap-3 bg-destructive/10 rounded-xl p-3.5"
                  >
                    <AlertCircle className="w-4 h-4 text-destructive shrink-0 mt-0.5" />
                    <p className="text-xs text-destructive leading-relaxed font-medium">
                      Internet Identity sign-in failed. Please try again.
                    </p>
                  </motion.div>
                )}

                <Button
                  data-ocid="admin.ii_login_button"
                  onClick={() => iiLogin()}
                  disabled={isLoggingIn}
                  className="w-full h-12 rounded-xl gold-gradient text-[oklch(0.15_0.02_50)] border-0 font-semibold hover:opacity-90 transition-opacity text-sm"
                >
                  {isLoggingIn ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Signing in…
                    </>
                  ) : (
                    <>
                      <KeyRound className="w-4 h-4 mr-2" />
                      Sign in with Internet Identity
                    </>
                  )}
                </Button>

                <button
                  type="button"
                  data-ocid="admin.back_button"
                  onClick={() => setStep("password")}
                  className="w-full text-xs text-muted-foreground hover:text-foreground transition-colors py-1"
                >
                  ← Back to password
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
