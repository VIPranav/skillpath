import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { auth, hasNeonAuthConfig } from './neon';

const AuthContext = createContext({
  user: null,
  session: null,
  token: null,
  loading: true,
  isAuthenticated: false,
  login: async () => {},
  signUp: async () => {},
  logout: async () => {},
  resetPassword: async () => {},
});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  const applySession = useCallback((nextSession) => {
    setSession(nextSession || null);
    setUser(nextSession?.user || null);
  }, []);

  useEffect(() => {
    if (!auth || !hasNeonAuthConfig) {
      setLoading(false);
      return undefined;
    }

    let mounted = true;
    auth
      .getSession()
      .then(({ data }) => {
        if (!mounted) return;
        applySession(data?.session || null);
      })
      .catch((error) => {
        console.error('Could not restore the Neon Auth session:', error);
        if (!mounted) return;
        applySession(null);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    // Supabase-compatible listener from @neon/auth.
    const listener = auth.onAuthStateChange?.((_event, nextSession) => {
      if (!mounted) return;
      applySession(nextSession || null);
      setLoading(false);
    });

    const unsubscribe =
      typeof listener === 'function'
        ? listener
        : listener?.data?.subscription?.unsubscribe?.bind(listener?.data?.subscription) ||
          listener?.subscription?.unsubscribe?.bind(listener?.subscription);

    return () => {
      mounted = false;
      unsubscribe?.();
    };
  }, [applySession]);

  const login = useCallback(async (email, password) => {
    if (!auth) {
      throw new Error('Neon Auth is not configured. Please check your environment variables.');
    }

    const { data, error } = await auth.signInWithPassword({ email, password });
    if (error) throw error;
    applySession(data?.session || null);
    return data;
  }, [applySession]);

  const signUp = useCallback(async (email, password, name) => {
    if (!auth) {
      throw new Error('Neon Auth is not configured. Please check your environment variables.');
    }

    const { data, error } = await auth.signUp({
      email,
      password,
      options: { data: { display_name: name, name } },
    });
    if (error) throw error;
    applySession(data?.session || null);
    return data;
  }, [applySession]);

  const logout = useCallback(async () => {
    if (!auth) {
      applySession(null);
      return;
    }
    await auth.signOut();
    applySession(null);
  }, [applySession]);

  const resetPassword = useCallback(async (email) => {
    if (!email) throw new Error('Please enter your email address.');
    if (!auth) {
      throw new Error('Neon Auth is not configured. Please check your environment variables.');
    }
    const { error } = await auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/login`,
    });
    if (error) throw error;
    return { message: `Password reset instructions sent to ${email}` };
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        token: session?.access_token || session?.token || null,
        loading,
        isAuthenticated: Boolean(user),
        login,
        signUp,
        logout,
        resetPassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
