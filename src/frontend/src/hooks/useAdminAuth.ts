const ADMIN_AUTH_KEY = "sweetbites_admin_auth";
const ADMIN_PASSWORD = "Monzimor";

// Admin token keys — must match what useActor.ts reads from sessionStorage
const ADMIN_TOKEN_STORAGE_KEY = "sweetbites_admin_token"; // localStorage persistence key
const ADMIN_TOKEN_SESSION_KEY = "caffeineAdminToken"; // sessionStorage key read by useActor.ts

export function useAdminAuth() {
  const isAuthenticated = (): boolean => {
    return localStorage.getItem(ADMIN_AUTH_KEY) === "true";
  };

  const login = (password: string): boolean => {
    if (password === ADMIN_PASSWORD) {
      localStorage.setItem(ADMIN_AUTH_KEY, "true");
      return true;
    }
    return false;
  };

  const logout = (): void => {
    localStorage.removeItem(ADMIN_AUTH_KEY);
    // Note: we intentionally keep the admin token in localStorage so the
    // next login doesn't require re-entering the token. Clear sessionStorage
    // so the next actor creation starts fresh.
    sessionStorage.removeItem(ADMIN_TOKEN_SESSION_KEY);
  };

  /**
   * Read the saved admin token from localStorage.
   * Returns null if the token has never been saved.
   */
  const getAdminToken = (): string | null => {
    return localStorage.getItem(ADMIN_TOKEN_STORAGE_KEY);
  };

  /**
   * Persist the admin token to both localStorage (for permanence) and
   * sessionStorage (so useActor.ts picks it up immediately on the next
   * actor creation).
   */
  const saveAdminToken = (token: string): void => {
    localStorage.setItem(ADMIN_TOKEN_STORAGE_KEY, token);
    sessionStorage.setItem(ADMIN_TOKEN_SESSION_KEY, token);
  };

  /**
   * Copy the token from localStorage → sessionStorage.
   * Call this BEFORE triggering Internet Identity login so that when
   * useActor.ts recreates the actor with the new II identity it finds the
   * correct token in sessionStorage and registers the principal as admin.
   */
  const activateAdminToken = (): void => {
    const token = localStorage.getItem(ADMIN_TOKEN_STORAGE_KEY);
    if (token) {
      sessionStorage.setItem(ADMIN_TOKEN_SESSION_KEY, token);
    }
  };

  /**
   * Returns true if an admin token has been saved in localStorage.
   */
  const hasAdminToken = (): boolean => {
    const token = localStorage.getItem(ADMIN_TOKEN_STORAGE_KEY);
    return token !== null && token.trim() !== "";
  };

  return {
    isAuthenticated,
    login,
    logout,
    getAdminToken,
    saveAdminToken,
    activateAdminToken,
    hasAdminToken,
  };
}
