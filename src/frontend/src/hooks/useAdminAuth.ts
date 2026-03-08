const ADMIN_AUTH_KEY = "sweetbites_admin_auth";
const ADMIN_PASSWORD = "Monzimor";

export function useAdminAuth() {
  const isAuthenticated = (): boolean => {
    return sessionStorage.getItem(ADMIN_AUTH_KEY) === "true";
  };

  const login = (password: string): boolean => {
    if (password === ADMIN_PASSWORD) {
      sessionStorage.setItem(ADMIN_AUTH_KEY, "true");
      return true;
    }
    return false;
  };

  const logout = (): void => {
    sessionStorage.removeItem(ADMIN_AUTH_KEY);
  };

  return { isAuthenticated, login, logout };
}
