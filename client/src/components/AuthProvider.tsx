"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { authClient, User, AuthState } from "@/lib/auth";

const AuthContext = createContext<{
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: { name: string; email: string; password: string }) => Promise<void>;
  logout: () => Promise<void>;
  updatePreferences: (preferences: any) => Promise<void>;
  refetchUser: () => Promise<void>;
} | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: authClient.getUser(),
    token: authClient.getToken(),
    isAuthenticated: authClient.isAuthenticated(),
    isLoading: true,
  });

  useEffect(() => {
    authClient.fetchUser().then(() => {
      setState({
        user: authClient.getUser(),
        token: authClient.getToken(),
        isAuthenticated: authClient.isAuthenticated(),
        isLoading: false,
      });
    });
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    await authClient.login(email, password);
    setState({
      user: authClient.getUser(),
      token: authClient.getToken(),
      isAuthenticated: authClient.isAuthenticated(),
      isLoading: false,
    });
  }, []);

  const register = useCallback(async (data: { name: string; email: string; password: string }) => {
    await authClient.register(data);
    setState({
      user: authClient.getUser(),
      token: authClient.getToken(),
      isAuthenticated: authClient.isAuthenticated(),
      isLoading: false,
    });
  }, []);

  const logout = useCallback(async () => {
    await authClient.logout();
    setState({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
    });
  }, []);

  const updatePreferences = useCallback(async (preferences: any) => {
    await authClient.updatePreferences(preferences);
    setState({
      user: authClient.getUser(),
      token: authClient.getToken(),
      isAuthenticated: authClient.isAuthenticated(),
      isLoading: false,
    });
  }, []);

  const refetchUser = useCallback(async () => {
    await authClient.fetchUser();
    setState({
      user: authClient.getUser(),
      token: authClient.getToken(),
      isAuthenticated: authClient.isAuthenticated(),
      isLoading: false,
    });
  }, []);

  if (!AuthContext) {
    throw new Error("AuthContext not initialized");
  }

  return (
    <AuthContext.Provider value={{
      user: state.user,
      isAuthenticated: state.isAuthenticated,
      isLoading: state.isLoading,
      login,
      register,
      logout,
      updatePreferences,
      refetchUser,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
