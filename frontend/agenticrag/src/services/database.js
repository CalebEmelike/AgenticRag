import supabase from '../lib/supabase';

// Chat Sessions Service
export const chatSessionsService = {
  // Get all chat sessions for the current user
  async getSessions(userId) {
    try {
      const { data, error } = await supabase
        .from('chat_sessions')
        .select('*')
        .eq('user_id', userId)
        .order('updated_at', { ascending: false });
      
      if (error) throw error;
      
      return data;
    } catch (error) {
      console.error('❌ Error fetching chat sessions:', error);
      throw error;
    }
  },

  // Create a new chat session
  async createSession(userId, title = 'New Chat') {
    try {
      const { data, error } = await supabase
        .from('chat_sessions')
        .insert([{ user_id: userId, title }])
        .select()
        .single();
      
      if (error) throw error;
      
      return data;
    } catch (error) {
      console.error('❌ Error creating chat session:', error);
      throw error;
    }
  },

  // Update a chat session
  async updateSession(sessionId, updates) {
    try {
      const { data, error } = await supabase
        .from('chat_sessions')
        .update(updates)
        .eq('id', sessionId)
        .select()
        .single();
      
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      console.error('Error updating chat session:', error);
      return { data: null, error };
    }
  },

  // Delete a chat session
  async deleteSession(sessionId) {
    try {
      const { error } = await supabase
        .from('chat_sessions')
        .delete()
        .eq('id', sessionId);
      
      if (error) throw error;
      return { error: null };
    } catch (error) {
      console.error('Error deleting chat session:', error);
      return { error };
    }
  }
};

// Messages Service
export const messagesService = {
  // Get all messages for a chat session
  async getSessionMessages(sessionId, userId) {
    try {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('session_id', sessionId)
        .eq('user_id', userId)
        .order('created_at', { ascending: true });
      
      if (error) throw error;
      
      return data;
    } catch (error) {
      console.error('❌ Error fetching messages:', error);
      throw error;
    }
  },

  // Add a new message to a session
  async addMessage(sessionId, role, content, userId, metadata = {}) {
    try {
      const { data, error } = await supabase
        .from('messages')
        .insert([{
          session_id: sessionId,
          user_id: userId,
          role,
          content,
          metadata
        }])
        .select()
        .single();
      
      if (error) throw error;
      
      return data;
    } catch (error) {
      console.error('❌ Error adding message:', error);
      throw error;
    }
  },

  // Add multiple messages at once
  async addMessages(messages) {
    try {
      const { data, error } = await supabase
        .from('messages')
        .insert(messages)
        .select();
      
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      console.error('Error adding messages:', error);
      return { data: null, error };
    }
  },

  // Update a message
  async updateMessage(messageId, updates) {
    try {
      const { data, error } = await supabase
        .from('messages')
        .update(updates)
        .eq('id', messageId)
        .select()
        .single();
      
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      console.error('Error updating message:', error);
      return { data: null, error };
    }
  },

  // Delete a message
  async deleteMessage(messageId) {
    try {
      const { error } = await supabase
        .from('messages')
        .delete()
        .eq('id', messageId);
      
      if (error) throw error;
      return { error: null };
    } catch (error) {
      console.error('Error deleting message:', error);
      return { error };
    }
  },

  // Subscribe to real-time message updates for a session
  subscribeToSession(sessionId, callback) {
    return supabase
      .channel(`messages:session_id=eq.${sessionId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'messages',
          filter: `session_id=eq.${sessionId}`
        },
        callback
      )
      .subscribe();
  }
};

// File Uploads Service
export const fileUploadsService = {
  // Upload a file to Supabase Storage
  async uploadFile(file, sessionId = null, messageId = null) {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/${Date.now()}.${fileExt}`;
      
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('chat-files')
        .upload(fileName, file);
      
      if (uploadError) throw uploadError;

      // Save file metadata to database
      const { data: fileRecord, error: dbError } = await supabase
        .from('file_uploads')
        .insert([{
          session_id: sessionId,
          message_id: messageId,
          filename: file.name,
          file_path: uploadData.path,
          file_size: file.size,
          mime_type: file.type
        }])
        .select()
        .single();
      
      if (dbError) throw dbError;
      
      return { data: fileRecord, error: null };
    } catch (error) {
      console.error('Error uploading file:', error);
      return { data: null, error };
    }
  },

  // Get download URL for a file
  async getFileUrl(filePath) {
    try {
      const { data, error } = await supabase.storage
        .from('chat-files')
        .createSignedUrl(filePath, 3600); // 1 hour expiry
      
      if (error) throw error;
      return { url: data.signedUrl, error: null };
    } catch (error) {
      console.error('Error getting file URL:', error);
      return { url: null, error };
    }
  },

  // Get user's file uploads
  async getUserFiles() {
    try {
      const { data, error } = await supabase
        .from('file_uploads')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      console.error('Error fetching user files:', error);
      return { data: null, error };
    }
  },

  // Delete a file
  async deleteFile(fileId, filePath) {
    try {
      // Delete from storage
      const { error: storageError } = await supabase.storage
        .from('chat-files')
        .remove([filePath]);
      
      if (storageError) throw storageError;

      // Delete from database
      const { error: dbError } = await supabase
        .from('file_uploads')
        .delete()
        .eq('id', fileId);
      
      if (dbError) throw dbError;
      
      return { error: null };
    } catch (error) {
      console.error('Error deleting file:', error);
      return { error };
    }
  }
};

// User Profile Service
export const userProfileService = {
  // Get user profile
  async getProfile() {
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .single();
      
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      console.error('Error fetching user profile:', error);
      return { data: null, error };
    }
  },

  // Update user profile
  async updateProfile(updates) {
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .update(updates)
        .select()
        .single();
      
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      console.error('Error updating user profile:', error);
      return { data: null, error };
    }
  }
};

// Real-time subscriptions helper
export const realtimeService = {
  // Subscribe to chat sessions changes
  subscribeToChatSessions(callback) {
    return supabase
      .channel('chat_sessions')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'chat_sessions'
        },
        callback
      )
      .subscribe();
  },

  // Unsubscribe from a channel
  unsubscribe(subscription) {
    if (subscription) {
      supabase.removeChannel(subscription);
    }
  }
};