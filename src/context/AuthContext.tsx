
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
import {
  normalizeEmail,
  normalizeUsername,
} from "../lib/validators";

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function accountTypeForRole(role: AccountRole) {
  if (role === "professional") return "professional";
  if (role === "seller") return "business";
  if (role === "both") return "both";
  return "customer";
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
    if (!supabase) {
      setLoading(false);
      return;
    }

    let active = true;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return;

      setSession(nextSession);
      setUser(nextSession?.user ?? null);

      if (!nextSession?.user) {
        setProfile(null);
        setLoading(false);
        return;
      }

      // Defer profile access until Supabase finishes its auth callback.
      setLoading(true);
      void Promise.resolve().then(async () => {
        if (!active) return;
        await loadProfile(nextSession.user.id);
        if (active) setLoading(false);
      });
    });

    void supabase.auth.getSession().then(async ({ data, error }) => {
      if (!active) return;

      if (error) {
        console.error("AFRINET session check failed:", error);
      }

      const currentSession = data.session;
      setSession(currentSession);
      setUser(currentSession?.user ?? null);

      if (currentSession?.user) {
        await loadProfile(currentSession.user.id);
      } else {
        setProfile(null);
      }

      if (active) setLoading(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [loadProfile]);

  const signIn = useCallback(async (email: string, password: string) => {
    if (!supabase) {
      throw new Error("AFRINET Supabase is not configured.");
    }

    const { error } = await supabase.auth.signInWithPassword({
      email: normalizeEmail(email),
      password,
    });

    if (error) throw error;
  }, []);

  const signUp = useCallback(
    async (
      email: string,
      password: string,
      fullName: string,
      username: string,
      preRegistration: PreRegistrationAnswers,
      accountRole: AccountRole
    ) => {
      if (!supabase) {
        throw new Error("AFRINET Supabase is not configured.");
      }

      const legacyAccountType = accountTypeForRole(accountRole);

      const redirectUrl = new URL(
        "/auth/callback",
        window.location.origin
      ).toString();

      const { data, error } = await supabase.auth.signUp({
        email: normalizeEmail(email),
        password,
        options: {
          emailRedirectTo: redirectUrl,
          data: {
            full_name: fullName.trim(),
            username: normalizeUsername(username),
            account_role: accountRole,
            account_type: legacyAccountType,
            pre_registration: {
              join_reason: preRegistration.join_reason,
              user_role: preRegistration.user_role,
            },
          },
        },
      });

      if (error) throw error;

      return {
        needsEmailConfirmation: !data.session,
      };
    },
    []
  );

  const signOut = useCallback(async () => {
    if (!supabase) {
      throw new Error("AFRINET Supabase is not configured.");
    }

    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!user) return;
    await loadProfile(user.id);
  }, [user, loadProfile]);

  const updateProfile = useCallback(
    async (updates: Partial<AfrinetProfile>) => {
      if (!user) {
        throw new Error("You must be signed in.");
      }

      const updated = await saveUserProfile(user.id, updates);
      setProfile(updated);
    },
    [user]
  );

  const value: AuthContextValue = {
    user,
    session,
    profile,
    loading,
    signIn,
    signUp,
    signOut,
    refreshProfile,
    updateProfile,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }

  return context;
}
