import { useState, useEffect, useCallback, useMemo } from "react";
import { AuthContext } from "./AuthContext";

import {
  getCurrentUser,
  loginUser,
  logoutUser,
  googleLoginApi,
} from "../api/auth.api";

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCurrentUser = async () => {
      try {
        const res = await getCurrentUser();
        setUser(res.data.data.user);
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    fetchCurrentUser();
  }, []);

  const login = useCallback(async (credentials) => {
    const res = await loginUser(credentials);
    setUser(res.data.data.user);
    return res.data;
  }, []);

  const googleLogin = useCallback(async (credential) => {
    const res = await googleLoginApi(credential);
    setUser(res.data.data.user);
    return res.data;
  }, []);

  const logout = useCallback(async () => {
    await logoutUser();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      login,
      googleLogin,
      logout,
    }),
    [user, loading, login, googleLogin, logout]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
