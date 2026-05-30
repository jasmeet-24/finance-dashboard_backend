import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useNavigate } from 'react-router-dom';
import * as authApi from '../api/auth.api';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const logout = useCallback(() => {
    localStorage.clear();
    setUser(null);
    setToken(null);
    navigate('/login', { replace: true });
  }, [navigate]);

  useEffect(() => {
    const storedToken = localStorage.getItem('finance_token');

    if (!storedToken) {
      setIsLoading(false);
      return;
    }

    setToken(storedToken);

    const hydrateUser = async () => {
      try {
        const response = await authApi.getMe();

        if (response.success) {
          setUser(response.data);
        } else {
          logout();
        }
      } catch {
        localStorage.clear();
        setUser(null);
        setToken(null);
      } finally {
        setIsLoading(false);
      }
    };

    hydrateUser();
  }, [logout]);

  const login = useCallback(async (email, password) => {
    try {
      const response = await authApi.login(email, password);

      if (!response.success) {
        return {
          success: false,
          message: response.error?.message || 'Unable to sign in.',
        };
      }

      localStorage.setItem('finance_token', response.data.token);
      setToken(response.data.token);
      setUser(response.data.user);

      return { success: true };
    } catch (error) {
      return {
        success: false,
        message:
          error?.error?.message ||
          error?.message ||
          'Unable to sign in with these credentials.',
      };
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      isLoading,
      isAuthenticated: Boolean(token && user),
      login,
      logout,
      setUser,
    }),
    [user, token, isLoading, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
