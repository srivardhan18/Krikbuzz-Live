import { requestJson } from "./api";

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  createdAt: string;
  preferences?: {
    favoriteTeams?: string[];
    notificationPreferences?: {
      matchUpdates?: boolean;
      chatMessages?: boolean;
      predictions?: boolean;
    };
    theme?: "light" | "dark" | "system";
  };
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

interface AuthResponse {
  success: boolean;
  data: { user: User };
}

interface SessionResponse {
  success: boolean;
  data: { user: User | null };
}

class AuthClient {
  private user: User | null = null;

  constructor() {
    if (typeof window !== "undefined") {
      localStorage.removeItem("krikbuzz_token");
      const storedUser = localStorage.getItem("krikbuzz_user");
      if (storedUser) {
        try {
          this.user = JSON.parse(storedUser);
        } catch {
          this.user = null;
        }
      }
    }
  }

  getUser(): User | null {
    return this.user;
  }

  isAuthenticated(): boolean {
    return !!this.user;
  }

  async register(data: { name: string; email: string; password: string }) {
    const result = await requestJson<AuthResponse>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    });
    this.setUser(result.data.user);
    return result.data;
  }

  async login(email: string, password: string) {
    const result = await requestJson<AuthResponse>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    this.setUser(result.data.user);
    return result.data;
  }

  async logout() {
    try {
      await requestJson<{ success: boolean }>("/api/auth/logout", { method: "POST" });
    } finally {
      this.setUser(null);
    }
  }

  async requestPasswordReset(email: string) {
    return requestJson<{ success: boolean; message: string }>("/api/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
  }

  async resetPassword(token: string, password: string) {
    return requestJson<{ success: boolean; message: string }>("/api/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({ token, password }),
    });
  }

  private setUser(user: User | null) {
    this.user = user;
    if (typeof window !== "undefined") {
      if (user) {
        localStorage.setItem("krikbuzz_user", JSON.stringify(user));
      } else {
        localStorage.removeItem("krikbuzz_user");
      }
    }
  }

  async fetchUser() {
    const result = await requestJson<SessionResponse>("/api/auth/session");
    this.setUser(result.data.user);
    return this.user;
  }

  async updatePreferences(preferences: NonNullable<User["preferences"]>) {
    if (!this.user) throw new Error("Not authenticated");
    const result = await requestJson<AuthResponse>("/api/auth/preferences", {
      method: "PATCH",
      body: JSON.stringify(preferences),
    });
    this.setUser(result.data.user);
    return result.data.user;
  }
}

export const authClient = new AuthClient();
