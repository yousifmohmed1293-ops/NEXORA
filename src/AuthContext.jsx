
import React, {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

import { subscribeToAuth } from "./auth";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    let unsubscribe;

    try {
      unsubscribe = subscribeToAuth((currentUser) => {
        setUser(currentUser);
        setLoading(false);
        setAuthError("");
      });
    } catch (error) {
      setAuthError(error.message);
      setLoading(false);
    }

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, loading, authError }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
}
