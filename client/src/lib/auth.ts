const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  createdAt: string;
  preferences?: any;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

class AuthClient {
  private token: string | null = null;
  private user: User | null = null;

  constructor() {
    // Load from localStorage on init
    if (typeof window !== "undefined") {
      this.token = localStorage.getItem("krikbuzz_token");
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

  getToken(): string | null {
    return this.token;
  }

  getUser(): User | null {
    return this.user;
  }

  isAuthenticated(): boolean {
    return !!this.token && !!this.user;
  }

  async register(data: { name: string; email: string; password: string }) {
    const res = await fetch(`${API_URL}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || "Registration failed");
    }
    this.setSession(json.data.user, json.data.token);
    return json.data;
  }

  async login(email: string, password: string) {
    const res = await fetch(`${API_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || "Login failed");
    }
    this.setSession(json.data.user, json.data.token);
    return json.data;
  }

  async logout() {
    this.token = null;
    this.user = null;
    if (typeof window !== "undefined") {
      localStorage.removeItem("krikbuzz_token");
      localStorage.removeItem("krikbuzz_user");
    }
  }

  private setSession(user: User, token: string) {
    this.token = token;
    this.user = user;
    if (typeof window !== "undefined") {
      localStorage.setItem("krikbuzz_token", token);
      localStorage.setItem("krikbuzz_user", JSON.stringify(user));
    }
  }

  async fetchUser() {
    if (!this.token) return null;
    const res = await fetch(`${API_URL}/api/auth/me`, {
      headers: { Authorization: `Bearer ${this.token}` },
    });
    if (!res.ok) {
      this.logout();
      return null;
    }
    const json = await res.json();
    if (json.success) {
      this.user = json.data.user;
      if (typeof window !== "undefined") {
        localStorage.setItem("krikbuzz_user", JSON.stringify(this.user));
      }
      return this.user;
    }
    return null;
  }

  async updatePreferences(preferences: any) {
    if (!this.token) throw new Error("Not authenticated");
    const res = await fetch(`${API_URL}/api/auth/preferences`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.token}`,
      },
      body: JSON.stringify(preferences),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || "Failed to update preferences");
    }
    return json.data;
  }

  authHeaders(): HeadersInit {
    const headers: HeadersInit = { "Content-Type": "application/json" };
    if (this.token) {
      (headers as any)["Authorization"] = `Bearer ${this.token}`;
    }
    return headers;
  }
}

export const authClient = new AuthClient();
