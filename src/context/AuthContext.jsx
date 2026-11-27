import React, { createContext, useContext, useState, useEffect } from 'react';
import { loginApi, registerApi, listUsersApi, verifyUserApi } from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('expense_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [allUsers, setAllUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [authError, setAuthError] = useState(null);

  // Verify that any stored user actually exists in the current database
  useEffect(() => {
    const initAuth = async () => {
      const saved = localStorage.getItem('expense_user');
      if (saved) {
        try {
          const res = await verifyUserApi();
          if (res.data.success && res.data.user) {
            setUser(res.data.user);
            localStorage.setItem('expense_user', JSON.stringify(res.data.user));
          } else {
            // Stale user not in database! Clear it!
            setUser(null);
            localStorage.removeItem('expense_user');
          }
        } catch {
          // User not found in DB
          setUser(null);
          localStorage.removeItem('expense_user');
        }
      }
      setIsReady(true);
      fetchUsers();
    };

    initAuth();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await listUsersApi();
      if (res.data.success) {
        setAllUsers(res.data.users || []);
      }
    } catch (e) {
      console.warn('Could not load user list:', e.message);
    }
  };

  const login = async (username, pin) => {
    setLoading(true);
    setAuthError(null);
    try {
      const res = await loginApi(username, pin);
      if (res.data.success) {
        const u = res.data.user;
        setUser(u);
        localStorage.setItem('expense_user', JSON.stringify(u));
        await fetchUsers();
        return { success: true, hasAccounts: res.data.hasAccounts };
      }
    } catch (err) {
      const msg = err.response?.data?.error || 'Invalid credentials';
      setAuthError(msg);
      return { success: false, error: msg };
    } finally {
      setLoading(false);
    }
  };

  const register = async (username, pin, fullName, currency = '₹') => {
    setLoading(true);
    setAuthError(null);
    try {
      const res = await registerApi(username, pin, fullName, currency);
      if (res.data.success) {
        const u = res.data.user;
        setUser(u);
        localStorage.setItem('expense_user', JSON.stringify(u));
        await fetchUsers();
        return { success: true, hasAccounts: false };
      }
    } catch (err) {
      const msg = err.response?.data?.error || 'Registration failed';
      setAuthError(msg);
      return { success: false, error: msg };
    } finally {
      setLoading(false);
    }
  };

  const switchUser = (selectedUser) => {
    setUser(selectedUser);
    localStorage.setItem('expense_user', JSON.stringify(selectedUser));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('expense_user');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        allUsers,
        loading,
        isReady,
        authError,
        login,
        register,
        switchUser,
        logout,
        refreshUsers: fetchUsers,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
