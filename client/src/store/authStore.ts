import { create } from 'zustand';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: 'student' | 'admin';
  institution?: string;
  department?: string;
  course?: string;
  yearOfStudy?: string;
  createdAt?: string;
}

export function isValidToken(token: string | null | undefined): token is string {
  return !!token && !token.startsWith('mock_') && token !== 'undefined' && token !== 'null';
}

interface AuthState {
  token: string | null;
  user: AuthUser | null;
  setSession: (token: string, user: AuthUser) => void;
  setUser: (user: AuthUser) => void;
  logout: () => void;
}

const stored = (() => {
  try {
    const raw = JSON.parse(localStorage.getItem('robolearn-auth') ?? 'null') as {
      token?: string;
      user?: AuthUser;
    } | null;

    if (raw?.token && isValidToken(raw.token) && raw.user?.role) {
      return { token: raw.token, user: raw.user };
    }

    if (raw?.token && !isValidToken(raw.token)) {
      localStorage.removeItem('robolearn-auth');
    }

    const legacyToken = localStorage.getItem('robolearn_token');
    const legacyUserRaw = localStorage.getItem('robolearn_user');
    if (legacyToken && isValidToken(legacyToken) && legacyUserRaw) {
      const legacyUser = JSON.parse(legacyUserRaw) as AuthUser;
      if (legacyUser?.role) {
        localStorage.setItem('robolearn-auth', JSON.stringify({ token: legacyToken, user: legacyUser }));
        return { token: legacyToken, user: legacyUser };
      }
    }

    if (legacyToken && !isValidToken(legacyToken)) {
      localStorage.removeItem('robolearn_token');
      localStorage.removeItem('robolearn_user');
    }

    return null;
  } catch {
    return null;
  }
})();

export const useAuthStore = create<AuthState>((set, get) => ({
  token: stored?.token ?? null,
  user: stored?.user ?? null,
  setSession: (token, user) => {
    localStorage.setItem('robolearn-auth', JSON.stringify({ token, user }));
    localStorage.setItem('robolearn_token', token);
    localStorage.setItem('robolearn_user', JSON.stringify(user));
    set({ token, user });
  },
  setUser: (user) => {
    const currentToken = localStorage.getItem('robolearn_token') ?? get().token;
    if (currentToken && isValidToken(currentToken)) {
      localStorage.setItem('robolearn-auth', JSON.stringify({ token: currentToken, user }));
    }
    localStorage.setItem('robolearn_user', JSON.stringify(user));
    set({ user });
  },
  logout: () => {
    localStorage.removeItem('robolearn-auth');
    localStorage.removeItem('robolearn_token');
    localStorage.removeItem('robolearn_user');
    localStorage.removeItem('token');
    try {
      sessionStorage.removeItem('robolearn_admin_user');
    } catch {
      // ignore storage errors
    }
    set({ token: null, user: null });
  },
}));
