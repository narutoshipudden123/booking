import React, { createContext, useState, useContext, useEffect } from 'react';
import { authService } from '../services/authService';
import { supabase } from '../services/supabaseClient';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Check if user is logged in
    const checkAuth = async () => {
      try {
        const session = await authService.getSession();
        if (session?.user) {
          setUser(session.user);
          const profile = await authService.getUserProfile(session.user.id);
          setUserProfile(profile);
        }
      } catch (err) {
        console.error('Auth check error:', err);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();

    // Listen for auth changes
    const { data } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (session?.user) {
          setUser(session.user);
          try {
            const profile = await authService.getUserProfile(session.user.id);
            setUserProfile(profile);
          } catch (err) {
            console.error('Error fetching profile:', err);
          }
        } else {
          setUser(null);
          setUserProfile(null);
        }
      }
    );

    return () => {
      if (data?.subscription) {
        data.subscription.unsubscribe();
      }
    };
  }, []);

  const signup = async (email, password, fullName, role) => {
    try {
      setError(null);
      const data = await authService.signup(email, password, fullName, role);
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const login = async (email, password) => {
    try {
      setError(null);
      const data = await authService.login(email, password);
      setUser(data.user);
      const profile = await authService.getUserProfile(data.user.id);
      setUserProfile(profile);
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const logout = async () => {
    try {
      setError(null);
      await authService.logout();
      setUser(null);
      setUserProfile(null);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const updateProfile = async (updates) => {
    try {
      setError(null);
      const updated = await authService.updateUserProfile(user.id, updates);
      setUserProfile(updated[0]);
      return updated[0];
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        userProfile,
        loading,
        error,
        signup,
        login,
        logout,
        updateProfile,
        isAuthenticated: !!user,
        isTeacher: userProfile?.role === 'teacher',
        isStudent: userProfile?.role === 'student',
        isBookEnthusiast: userProfile?.role === 'book_enthusiast',
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
