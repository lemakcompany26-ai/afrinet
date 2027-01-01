import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { User, Session } from "@supabase/supabase-js";

import type {
  AfrinetProfile,
  AuthContextValue,
  AccountRole,
} from "../types/auth";
import type { PreRegistrationAnswers } from "../types/onboarding";

import { supabase } from "../lib/supabase";
import { getUserProfile, saveUserProfile } from "../lib/profile";
import { normalizeEmail, normalizeUsername } from "../lib/validators";

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function accountTypeForRole(role: AccountRole) {
  if (role === "professional") return "professional";
  if (role === "seller") return "business";
  if (role === "both") return "both";
  return "customer";
}

function requireClient() {
  if (!supabase) throw new Error("AFRINET authentication is not configured.");
  return supabase;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<AfrinetProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const loadProfile = useCallback(async (userId: string) => {
    try {
      const result = await getUserProfile(userId);
      setProfile(result);
      return result;
    } catch (error) {
      console.error("AFRINET profile loading failed:", error);
      setProfile(null);
      return null;
    }
  }, []);

  useEffect(() => {
    const client = supabase;
    if (!client) {
      setLoading(false);
      return;
    }

    let active = true;

    const { data: { subscription } } = client.auth.onAuthStateChange(
      (_event, nextSession) => {
        if (!active) return;
        setSession(nextSession);
        setUser(nextSession?.user ?? null);

        if (!nextSession?.user) {
          setProfile(null);
          setLoading(false);
          return;
        }

        setLoading(true);
        void Promise.resolve().then(async () => {
          await loadProfile(nextSession.user.id);
          if (active) setLoading(false);
        });
      }
    );

    void client.auth.getSession().then(async ({ data, error }) => {
      if (!active) return;
      if (error) console.error("Session restore failed:", error);
      setSession(data.session);
      setUser(data.session?.user ?? null);

      if (data.session?.user) await loadProfile(data.session.user.id);
      if (active) setLoading(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [loadProfile]);

  const signIn = useCallback(async (email: string, password: string) => {
    const { error } = await requireClient().auth.signInWithPassword({
      email: normalizeEmail(email),
      password,
    });
    if (error) throw error;
  }, []);

  const signInWithGoogle = useCallback(async () => {
    const client = requireClient();
    const { error } = await client.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: new URL("/auth/callback", window.location.origin).toString(),
        queryParams: { access_type: "offline", prompt: "select_account" },
      },
    });
    if (error) throw error;
  }, []);

  const signUp = useCallback(async (
    email: string,
    password: string,
    fullName: string,
    username: string,
    phone: string,
    preRegistration: PreRegistrationAnswers,
    accountRole: AccountRole
  ) => {
    const client = requireClient();
    const { data, error } = await client.auth.signUp({
      email: normalizeEmail(email),
      password,
      options: {
        data: {
          full_name: fullName.trim(),
          username: normalizeUsername(username),
          phone: phone.trim(),
          account_role: accountRole,
          account_type: accountTypeForRole(accountRole),
          pre_registration: preRegistration,
        },
      },
    });

    if (error) throw error;
    return { needsEmailConfirmation: !data.session };
  }, []);

  const verifyRegistration = useCallback(async (email: string, token: string) => {
    const { error } = await requireClient().auth.verifyOtp({
      email: normalizeEmail(email),
      token: token.trim(),
      type: "signup",
    });
    if (error) throw error;
  }, []);

  const resendRegistrationCode = useCallback(async (email: string) => {
    const { error } = await requireClient().auth.resend({
      type: "signup",
      email: normalizeEmail(email),
    });
    if (error) throw error;
  }, []);

  const requestPasswordReset = useCallback(async (email: string) => {
    const redirectTo = new URL("/reset-password", window.location.origin).toString();
    const { error } = await requireClient().auth.resetPasswordForEmail(
      normalizeEmail(email),
      { redirectTo }
    );
    if (error) throw error;
  }, []);

  const verifyPasswordReset = useCallback(async (email: string, token: string) => {
    const { error } = await requireClient().auth.verifyOtp({
      email: normalizeEmail(email),
      token: token.trim(),
      type: "recovery",
    });
    if (error) throw error;
  }, []);

  const updatePassword = useCallback(async (password: string) => {
    const { error } = await requireClient().auth.updateUser({ password });
    if (error) throw error;
  }, []);

  const signOut = useCallback(async () => {
    const { error } = await requireClient().auth.signOut();
    if (error) throw error;
  }, []);

  const refreshProfile = useCallback(async () => {
    if (user) await loadProfile(user.id);
  }, [user, loadProfile]);

  const updateProfile = useCallback(async (updates: Partial<AfrinetProfile>) => {
    if (!user) throw new Error("You must be signed in.");
    const updated = await saveUserProfile(user.id, updates);
    setProfile(updated);
  }, [user]);

  return (
    <AuthContext.Provider value={{
      user, session, profile, loading,
      signIn, signInWithGoogle, signUp,
      verifyRegistration, resendRegistrationCode,
      requestPasswordReset, verifyPasswordReset, updatePassword,
      signOut, refreshProfile, updateProfile,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside AuthProvider.");
  return value;
}
