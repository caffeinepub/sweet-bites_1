import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useAdminAuth } from "@/hooks/useAdminAuth";
import { useInternetIdentity } from "@/hooks/useInternetIdentity";
import { useNavigate } from "@tanstack/react-router";
import {
  AlertCircle,
  Eye,
  EyeOff,
  HelpCircle,
  KeyRound,
  Loader2,
  ShieldCheck,
  ShoppingBag,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";

type LoginStep = "password" | "token" | "identity";

export function AdminLoginPage() {
  const navigate = useNavigate();
  const {
    isAuthenticated,
    login,
    hasAdminToken,
    saveAdminToken,
    activateAdminToken,
  } = useAdminAuth();
  const {
    identity,
    login: iiLogin,
    isLoggingIn,
    isLoginSuccess,
    isLoginError,
    loginError,
  } = useInternetIdentity();

  // Determine the initial step:
  // - If not password-authenticated → step 1 (password)
  // - If password ok but no token saved → step 2 (token)
  // - If password ok and token saved → step 3 (identity)
  const getInitialStep = (): LoginStep => {
    if (!isAuthenticated()) return "password";
    if (!hasAdminToken()) return "token";
    return "identity";
  };

  const [step, setStep] = useState<LoginStep>(getInitialStep);

  // Password step state
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [passwordError, setPasswordError] = useState(false);
  const passwordInputRef = useRef<HTMLInputElement>(null);

  // Token step state
  const [tokenInput, setTokenInput] = useState("");
  const [showToken, setShowToken] = useState(false);
  const [tokenError, setTokenError] = useState("");
  const tokenInputRef = useRef<HTMLInputElement>(null);

  // ── On mount: auto-read token from URL hash ──────────────────────────────
  // The Caffeine management URL contains #caffeineAdminToken=xxx
  // If the admin navigates here from that URL, we pick it up automatically.
  // biome-ignore lint/correctness/useExhaustiveDependencies: intentionally run once; saveAdminToken is stable
  useEffect(() => {
    const hash = window.location.hash;
    if (!hash) return;

    // Parse key=value pairs after the first #
    // Handles both #caffeineAdminToken=xxx and #/route?caffeineAdminToken=xxx
    const hashContent = hash.startsWith("#") ? hash.slice(1) : hash;
    const params = new URLSearchParams(hashContent);
    const token = params.get("caffeineAdminToken");

    if (token?.trim()) {
      saveAdminToken(token.trim());
      // Remove token from URL for security
      window.history.replaceState(
        null,
        "",
        window.location.pathname + window.location.search,
      );
    }
  }, []);

  // ── Redirect if already fully authenticated ──────────────────────────────
  // biome-ignore lint/correctness/useExhaustiveDependencies: isAuthenticated/hasAdminToken are stable hook returns
  useEffect(() => {
    if (isAuthenticated() && hasAdminToken() && identity) {
      navigate({ to: "/admin" });
    }
  }, [identity, navigate]);

  // ── After II login succeeds → go to dashboard ────────────────────────────
  useEffect(() => {
    if (
      step === "identity" &&
      (isLoginSuccess ||
        (isLoginError &&
          loginError?.message === "User is already authenticated"))
    ) {
      navigate({ to: "/admin" });
    }
  }, [isLoginSuccess, isLoginError, loginError, step, navigate]);

  // ── Step 1: Password ──────────────────────────────────────────────────────
  const handlePasswordSubmit = () => {
    const success = login(password);
    if (success) {
      // If token already saved, go straight to II step
      if (hasAdminToken()) {
        setStep("identity");
      } else {
        setStep("token");
      }
    } else {
      setPasswordError(true);
      setPassword("");
      passwordInputRef.current?.focus();
    }
  };

  // ── Step 2: Admin Token ───────────────────────────────────────────────────
  const handleTokenSubmit = () => {
    const trimmed = tokenInput.trim();
    if (!trimmed) {
      setTokenError("Please enter your admin token.");
      tokenInputRef.current?.focus();
      return;
    }
    saveAdminToken(trimmed);
    setTokenError("");
    setStep("identity");
  };

  // ── Step 3: Internet Identity ─────────────────────────────────────────────
  const handleIILogin = () => {
    // Ensure sessionStorage has the token BEFORE II login triggers actor recreation
    activateAdminToken();
    iiLogin();
  };

  // Step progress: password=0, token=1, identity=2
  const stepIndex = step === "password" ? 0 : step === "token" ? 1 : 2;

  return (
    <TooltipProvider>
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

            {/* Step progress indicators */}
            <div className="flex items-center gap-2 mb-6">
              {(["password", "token", "identity"] as const).map((s, i) => (
                <div
                  key={s}
                  className={`flex-1 h-1.5 rounded-full transition-all duration-300 ${
                    i <= stepIndex ? "bg-[oklch(0.75_0.14_75)]" : "bg-muted"
                  }`}
                />
              ))}
            </div>

            <AnimatePresence mode="wait">
              {/* ── Step 1: Password ──────────────────────────────── */}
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
                    Step 1 of 3 — Enter your admin password
                  </p>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="admin-password"
                      className="text-sm font-medium text-foreground block"
                    >
                      Password
                    </label>
                    <div className="relative">
                      <Input
                        ref={passwordInputRef}
                        id="admin-password"
                        data-ocid="admin.login.input"
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          if (passwordError) setPasswordError(false);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handlePasswordSubmit();
                        }}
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

                  {passwordError && (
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

              {/* ── Step 2: Admin Token ───────────────────────────── */}
              {step === "token" && (
                <motion.div
                  key="token-step"
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-4"
                >
                  <p className="text-xs text-muted-foreground text-center mb-2">
                    Step 2 of 3 — Enter your admin token
                  </p>

                  {/* Explanation card */}
                  <div className="bg-secondary/60 rounded-2xl p-4 space-y-2">
                    <div className="flex items-start gap-3">
                      <ShieldCheck className="w-5 h-5 text-[oklch(0.58_0.15_72)] shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-semibold text-foreground leading-snug mb-1">
                          One-time setup required
                        </p>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                          To save products and posts, enter your admin token.
                          This is stored securely on your device and won't be
                          asked again.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Token input */}
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-1.5">
                      <label
                        htmlFor="admin-token"
                        className="text-sm font-medium text-foreground"
                      >
                        Admin Token
                      </label>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button
                            type="button"
                            className="text-muted-foreground hover:text-foreground transition-colors"
                            aria-label="Where do I find my token?"
                          >
                            <HelpCircle className="w-3.5 h-3.5" />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent
                          side="top"
                          className="max-w-[240px] text-xs leading-relaxed"
                        >
                          Find your token in your Caffeine dashboard management
                          URL — it appears after{" "}
                          <span className="font-mono">
                            #caffeineAdminToken=
                          </span>{" "}
                          in the address bar.
                        </TooltipContent>
                      </Tooltip>
                    </div>
                    <div className="relative">
                      <Input
                        ref={tokenInputRef}
                        id="admin-token"
                        data-ocid="admin.token.input"
                        type={showToken ? "text" : "password"}
                        value={tokenInput}
                        onChange={(e) => {
                          setTokenInput(e.target.value);
                          if (tokenError) setTokenError("");
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handleTokenSubmit();
                        }}
                        placeholder="Paste your admin token here"
                        className="h-12 rounded-xl pr-12 text-sm font-mono"
                        autoFocus
                        autoComplete="off"
                        spellCheck={false}
                      />
                      <button
                        type="button"
                        data-ocid="admin.token.toggle"
                        onClick={() => setShowToken((prev) => !prev)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors p-1 rounded-lg"
                        aria-label={showToken ? "Hide token" : "Show token"}
                      >
                        {showToken ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {tokenError && (
                    <motion.div
                      data-ocid="admin.token.error_state"
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                      className="flex items-start gap-3 bg-destructive/10 rounded-xl p-3.5"
                    >
                      <AlertCircle className="w-4 h-4 text-destructive shrink-0 mt-0.5" />
                      <p className="text-xs text-destructive leading-relaxed font-medium">
                        {tokenError}
                      </p>
                    </motion.div>
                  )}

                  <Button
                    data-ocid="admin.token.submit_button"
                    onClick={handleTokenSubmit}
                    disabled={!tokenInput.trim()}
                    className="w-full h-12 rounded-xl gold-gradient text-[oklch(0.15_0.02_50)] border-0 font-semibold hover:opacity-90 transition-opacity text-sm"
                  >
                    Save &amp; Continue
                  </Button>

                  <button
                    type="button"
                    data-ocid="admin.token.back_button"
                    onClick={() => setStep("password")}
                    className="w-full text-xs text-muted-foreground hover:text-foreground transition-colors py-1"
                  >
                    ← Back to password
                  </button>
                </motion.div>
              )}

              {/* ── Step 3: Internet Identity ────────────────────── */}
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
                    Step 3 of 3 — Sign in with Internet Identity
                  </p>

                  <div className="bg-secondary/60 rounded-2xl p-4 space-y-2">
                    <div className="flex items-start gap-3">
                      <KeyRound className="w-5 h-5 text-[oklch(0.58_0.15_72)] shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-semibold text-foreground leading-snug mb-1">
                          Final verification
                        </p>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                          Sign in with Internet Identity to authorize all write
                          operations — adding, editing, and deleting products
                          and posts.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Suppress the "User is already authenticated" false error */}
                  {isLoginError &&
                    loginError?.message !== "User is already authenticated" && (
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
                    onClick={handleIILogin}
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
                    onClick={() =>
                      setStep(hasAdminToken() ? "password" : "token")
                    }
                    className="w-full text-xs text-muted-foreground hover:text-foreground transition-colors py-1"
                  >
                    ← Back
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </TooltipProvider>
  );
}
