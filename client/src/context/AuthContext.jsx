import { useEffect, useState } from "react";
import { logoutUser } from "../services/authService";
import AuthContext from "./auth-context";
import { clearStoredAuth, readStoredUser } from "./authStorage";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => readStoredUser());

  useEffect(() => {
    const handleInvalidAuth = () => {
      clearStoredAuth();
      setUser(null);
    };

    window.addEventListener("nexora:auth-invalid", handleInvalidAuth);
    return () =>
      window.removeEventListener("nexora:auth-invalid", handleInvalidAuth);
  }, []);

  const login = (token, userData) => {
    localStorage.setItem("nexora_token", token);
    localStorage.setItem("nexora_user", JSON.stringify(userData));
    setUser(userData);
  };

  const logout = async () => {
    try {
      await logoutUser();
    } catch (error) {
      console.error("Server logout failed; clearing local credentials.", error);
    } finally {
      clearStoredAuth();
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
