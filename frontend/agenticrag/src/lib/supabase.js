import { createClient } from '@supabase/supabase-js'

// Supabase configuration
const supabaseUrl = process.env.REACT_APP_SUPABASE_URL;
const supabaseAnonKey = process.env.REACT_APP_SUPABASE_ANON_KEY;

// Enhanced error handling for missing environment variables
if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ Missing Supabase environment variables!');
  console.error('Please create a .env file in the frontend/agenticrag directory with your Supabase credentials.');
  console.error('See .env.example for the required format.');
  
  // For development, we'll create a mock client to prevent crashes
  if (process.env.NODE_ENV === 'development') {
    console.warn('Running in development mode with mock Supabase client. Please configure your .env file.');
  } else {
    throw new Error('Missing Supabase environment variables. Please check your .env file.');
  }
}

// Create Supabase client or mock client for development
let supabase;

if (!supabaseUrl || !supabaseAnonKey) {
  // Mock client for development when env vars are missing
  const mockAuth = {
    signUp: async () => ({ data: null, error: { message: 'Please configure Supabase environment variables' } }),
    signInWithPassword: async () => ({ data: null, error: { message: 'Please configure Supabase environment variables' } }),
    signOut: async () => ({ error: null }),
    getSession: async () => ({ data: { session: null }, error: null }),
    onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } })
  };
  
  const mockFrom = () => ({
    select: () => ({ data: [], error: null }),
    insert: () => ({ data: null, error: { message: 'Please configure Supabase environment variables' } }),
    update: () => ({ data: null, error: { message: 'Please configure Supabase environment variables' } }),
    delete: () => ({ data: null, error: { message: 'Please configure Supabase environment variables' } })
  });
  
  supabase = {
    auth: mockAuth,
    from: mockFrom
  };
} else {
  supabase = createClient(supabaseUrl, supabaseAnonKey);
}



// Auth helper functions
export const auth = {
  // Sign up with email and password
  signUp: async (email, password, userData = {}) => {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: userData // Additional user metadata
        }
      })
      return { data, error }
    } catch (error) {
      return { data: null, error }
    }
  },

  // Sign in with email and password
  signIn: async (email, password) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      })
      return { data, error }
    } catch (error) {
      return { data: null, error }
    }
  },

  // Sign out
  signOut: async () => {
    try {
      const { error } = await supabase.auth.signOut()
      return { error }
    } catch (error) {
      return { error }
    }
  },

  // Get current user
  getCurrentUser: async () => {
    try {
      const { data: { user }, error } = await supabase.auth.getUser()
      return { user, error }
    } catch (error) {
      return { user: null, error }
    }
  },

  // Get current session
  getCurrentSession: async () => {
    try {
      const { data: { session }, error } = await supabase.auth.getSession()
      return { session, error }
    } catch (error) {
      return { session: null, error }
    }
  },

  // Listen to auth state changes
  onAuthStateChange: (callback) => {
    return supabase.auth.onAuthStateChange(callback)
  },

  // Reset password
  resetPassword: async (email) => {
    try {
      const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`
      })
      return { data, error }
    } catch (error) {
      return { data: null, error }
    }
  },

  // Update password
  updatePassword: async (newPassword) => {
    try {
      const { data, error } = await supabase.auth.updateUser({
        password: newPassword
      })
      return { data, error }
    } catch (error) {
      return { data: null, error }
    }
  },

  // Update user metadata
  updateUser: async (userData) => {
    try {
      const { data, error } = await supabase.auth.updateUser({
        data: userData
      })
      return { data, error }
    } catch (error) {
      return { data: null, error }
    }
  },

}

// Database helper functions
export const db = {
  // Generic select function
  select: (table, columns = '*') => {
    return supabase.from(table).select(columns)
  },

  // Generic insert function
  insert: (table, data) => {
    return supabase.from(table).insert(data)
  },

  // Generic update function
  update: (table, data) => {
    return supabase.from(table).update(data)
  },

  // Generic delete function
  delete: (table) => {
    return supabase.from(table).delete()
  },

  // Real-time subscription
  subscribe: (table, callback, filter = '*') => {
    return supabase
      .channel(`public:${table}`)
      .on('postgres_changes', 
        { event: filter, schema: 'public', table }, 
        callback
      )
      .subscribe()
   }
 }

// Test Supabase connection and log results
export const testSupabaseConnection = async () => {
  try {
    // Test 1: Check if client is initialized
    if (!supabase) {
      console.error('❌ Supabase client not initialized');
      return false;
    }
    
    // Test 2: Test authentication service
    const { data: authData, error: authError } = await supabase.auth.getSession();
    if (authError) {
      console.error('❌ Auth service error:', authError.message);
      return false;
    }
    
    // Test 3: Test database connection by checking tables
    const tables = ['user_profiles', 'chat_sessions', 'messages'];
    
    for (const table of tables) {
      try {
        const { data, error } = await supabase
          .from(table)
          .select('*')
          .limit(1);
        
        if (error && error.code !== 'PGRST116') {
          console.error(`❌ Table '${table}' error:`, error.message);
          return false;
        }
      } catch (err) {
        console.error(`❌ Error testing table '${table}':`, err.message);
        return false;
      }
    }
    
    return true;
    
  } catch (error) {
    console.error('❌ Connection test failed:', error.message);
    return false;
  }
};

// Test function is available globally but doesn't auto-run to reduce console noise

export default supabase