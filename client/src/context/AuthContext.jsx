import { useState } from "react";
import { logoutUser } from "../services/authService";
import AuthContext from "./auth-context";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    if (!localStorage.getItem("nexora_token")) {
      return null;
    }

    const saved = localStorage.getItem("nexora_user");
    return saved ? JSON.parse(saved) : null;
  });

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
      localStorage.removeItem("nexora_token");
      localStorage.removeItem("nexora_user");
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
