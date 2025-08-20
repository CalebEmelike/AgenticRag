import React, { createContext, useContext, useState, useEffect } from 'react';
import supabase, { testSupabaseConnection } from '../lib/supabase';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [session, setSession] = useState(null);

  // Check for existing session on app load
  useEffect(() => {
    const checkAuthStatus = async () => {
      try {
        // Get current session
        const { data: { session: currentSession }, error } = await supabase.auth.getSession();
        
        if (error) {
          console.error('❌ Error getting session:', error);
        } else if (currentSession) {
          setSession(currentSession);
          setUser({
            id: currentSession.user.id,
            email: currentSession.user.email,
            name: currentSession.user.user_metadata?.name || currentSession.user.email?.split('@')[0],
            ...currentSession.user.user_metadata
          });
          setIsAuthenticated(true);
        }
      } catch (error) {
        console.error('❌ Error checking auth status:', error);
      } finally {
        setIsLoading(false);
      }
    };

    checkAuthStatus();

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session) {
        setSession(session);
        setUser({
          id: session.user.id,
          email: session.user.email,
          name: session.user.user_metadata?.name || session.user.email?.split('@')[0],
          ...session.user.user_metadata
        });
        setIsAuthenticated(true);
      } else {
        setSession(null);
        setUser(null);
        setIsAuthenticated(false);
      }
      
      setIsLoading(false);
    });

    // Expose test function globally for manual testing
    window.testSupabase = testSupabaseConnection;

    // Cleanup subscription
    return () => {
      subscription?.unsubscribe();
    };
  }, []);

  const login = async (email, password) => {
    try {
      setIsLoading(true);
      
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      
      if (error) {
        return { success: false, error: error.message };
      }
      
      if (data.user) {
        // User state will be updated by the auth state change listener
        return { success: true };
      }
      
      return { success: false, error: 'Login failed' };
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, error: 'Login failed' };
    } finally {
      setIsLoading(false);
    }
  };

  const signup = async (name, email, password) => {
    try {
      setIsLoading(true);
      
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { name }
        }
      });
      
      if (error) {
        console.error('🚫 Signup error:', error);
        
        // Handle specific error types
        if (error.message?.includes('rate limit') || error.status === 429) {
          return { 
            success: false, 
            error: '⏰ Too many signup attempts. Please wait a few minutes before trying again.' 
          };
        }
        
        if (error.message?.includes('already registered')) {
          return { 
            success: false, 
            error: '📧 This email is already registered. Try signing in instead.' 
          };
        }
        
        if (error.message?.includes('invalid email')) {
          return { 
            success: false, 
            error: '📧 Please enter a valid email address.' 
          };
        }
        
        if (error.message?.includes('password')) {
          return { 
            success: false, 
            error: '🔒 Password must be at least 6 characters long.' 
          };
        }
        
        return { success: false, error: error.message || 'Signup failed' };
      }
      
      if (data.user) {
        // Check if email confirmation is required
        if (!data.session) {
          return { 
            success: true, 
            message: '📧 Please check your email to confirm your account before signing in.' 
          };
        }
        
        // User state will be updated by the auth state change listener
        return { success: true };
      }
      
      return { success: false, error: 'Signup failed' };
    } catch (error) {
      console.error('❌ Signup error:', error);
      
      // Handle network errors
      if (error.name === 'NetworkError' || !navigator.onLine) {
        return { 
          success: false, 
          error: '🌐 Network error. Please check your internet connection and try again.' 
        };
      }
      
      return { success: false, error: 'Signup failed. Please try again.' };
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      
      if (error) {
        return { success: false, error: error.message };
      }
      
      // User state will be updated by the auth state change listener
      return { success: true };
    } catch (error) {
      console.error('Logout error:', error);
      return { success: false, error: 'Logout failed' };
    }
  };

  const updateUser = async (updatedData) => {
    try {
      const { data, error } = await supabase.auth.updateUser(updatedData);
      
      if (error) {
        return { success: false, error: error.message };
      }
      
      // User state will be updated by the auth state change listener
      return { success: true };
    } catch (error) {
      console.error('Update user error:', error);
      return { success: false, error: 'Update failed' };
    }
  };

  const getAuthToken = () => {
    return session?.access_token || null;
  };

  const value = {
    user,
    session,
    isAuthenticated,
    isLoading,
    login,
    signup,
    logout,
    updateUser,
    getAuthToken,
    supabase
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

const me = async () => {
  const { data, error } = await supabase.auth.getUser();
  if (error) {
    console.error('Error fetching user:', error);
    return null;
  }
  return data.user;
};

export default AuthContext;

// Handle specific error typesdfg