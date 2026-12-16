// Zustand — access token en memoria, nunca en localStorage (ARCHITECTURE.md §6)
import { create } from "zustand";

export interface AuthUser {
  id: string;
  email: string;
  username: string;
  role?: "student" | "admin";
  preferences?: Record<string, unknown>;
}

interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  bootstrapped: boolean;
  setSession: (user: AuthUser, accessToken: string) => void;
  setUser: (user: AuthUser) => void;
  setAccessToken: (token: string) => void;
  setBootstrapped: (value: boolean) => void;
  clearSession: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  bootstrapped: false,
  setSession: (user, accessToken) => set({ user, accessToken, bootstrapped: true }),
  setUser: (user) => set({ user }),
  setAccessToken: (accessToken) => set({ accessToken }),
  setBootstrapped: (bootstrapped) => set({ bootstrapped }),
  clearSession: () => set({ user: null, accessToken: null, bootstrapped: true }),
}));
