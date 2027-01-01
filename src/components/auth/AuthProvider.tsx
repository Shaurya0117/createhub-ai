"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";

export interface UserSession {
  name: string;
  email: string;
  signedInAt: string;
}

interface AuthContextValue {
  user: UserSession | null;
  signIn: (payload: { name: string; email: string }) => void;
  signOut: () => void;
}

const STORAGE_KEY = "createhub_auth_session_v1";
const AUTH_EVENT = "createhub-auth-change";

const AuthContext = createContext<AuthContextValue>({
  user: null,
  signIn: () => {},
  signOut: () => {},
});

let cachedRaw: string | null | undefined = undefined;
let cachedUser: UserSession | null = null;

function readStoredUser(): UserSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedUser;
    cachedRaw = raw;
    if (!raw) {
      cachedUser = null;
      return null;
    }
    const parsed = JSON.parse(raw) as Partial<UserSession>;
    if (
      typeof parsed?.email === "string" &&
      typeof parsed?.name === "string"
    ) {
      cachedUser = {
        name: parsed.name,
        email: parsed.email,
        signedInAt: parsed.signedInAt || new Date().toISOString(),
      };
      return cachedUser;
    }
    cachedUser = null;
    return null;
  } catch {
    cachedUser = null;
    return null;
  }
}

function subscribe(callback: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(AUTH_EVENT, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(AUTH_EVENT, callback);
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const user = useSyncExternalStore(subscribe, readStoredUser, () => null);

  const signIn = useCallback((payload: { name: string; email: string }) => {
    const session: UserSession = {
      name: payload.name.trim() || "Creator",
      email: payload.email.trim().toLowerCase(),
      signedInAt: new Date().toISOString(),
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    window.dispatchEvent(new Event(AUTH_EVENT));
  }, []);

  const signOut = useCallback(() => {
    window.localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new Event(AUTH_EVENT));
  }, []);

  const value = useMemo(
    () => ({ user, signIn, signOut }),
    [user, signIn, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
