# 🗄️ Supabase Database Setup Guide

## 🚨 Current Issue
Your Supabase connection is working, but the database tables don't exist yet. The console errors show:
- ❌ Table 'user_profiles' not found
- ❌ Table 'chat_sessions' not found  
- ❌ Table 'messages' not found

## 🛠️ Quick Fix Steps

### Step 1: Access Supabase Dashboard
1. Go to [https://supabase.com/dashboard](https://supabase.com/dashboard)
2. Sign in to your account
3. Select your project: `vrhzrqetxjuvglqhzasz`

### Step 2: Open SQL Editor
1. In your Supabase dashboard, click **"SQL Editor"** in the left sidebar
2. Click **"New Query"** to create a new SQL script

### Step 3: Run the Schema
1. Copy the entire contents of `frontend/agenticrag/supabase-schema.sql`
2. Paste it into the SQL Editor
3. Click **"Run"** to execute the script

### Step 4: Verify Tables Created
After running the schema, you should see these tables in your **"Table Editor"**:
- ✅ `user_profiles`
- ✅ `chat_sessions`
- ✅ `messages`
- ✅ `file_uploads`

## 🔍 What the Schema Creates

### Tables Structure:
```sql
-- User profiles (extends auth.users)
user_profiles {
  id: UUID (references auth.users)
  email: TEXT
  name: TEXT
  avatar_url: TEXT
  created_at: TIMESTAMP
  updated_at: TIMESTAMP
}

-- Chat sessions
chat_sessions {
  id: UUID
  user_id: UUID (references auth.users)
  title: TEXT
  created_at: TIMESTAMP
  updated_at: TIMESTAMP
}

-- Messages in chat sessions
messages {
  id: UUID
  session_id: UUID (references chat_sessions)
  user_id: UUID (references auth.users)
  role: TEXT ('user', 'assistant', 'system', 'tool')
  content: TEXT
  metadata: JSONB
  created_at: TIMESTAMP
}

-- File uploads
file_uploads {
  id: UUID
  user_id: UUID
  session_id: UUID
  message_id: UUID
  filename: TEXT
  file_path: TEXT
  file_size: INTEGER
  mime_type: TEXT
  created_at: TIMESTAMP
}
```

### Security Features:
- 🔒 **Row Level Security (RLS)** enabled on all tables
- 👤 **User isolation**: Users can only access their own data
- 🛡️ **Automatic policies**: Insert, select, update, delete policies configured
- 🔄 **Auto-profile creation**: New users get profiles automatically

### Performance Features:
- 📈 **Optimized indexes** for common queries
- ⚡ **Timestamp triggers** for automatic updated_at fields
- 🔄 **Real-time ready** (optional subscriptions)

## 🧪 Test After Setup

Once you've run the schema:

1. **Refresh your React app** (http://localhost:3000)
2. **Open browser console** (F12)
3. **Look for these success messages**:
   ```
   ✅ Table 'user_profiles' accessible
   ✅ Table 'chat_sessions' accessible
   ✅ Table 'messages' accessible
   ```

4. **Test the debug panel**:
   - Click the 🔧 button in bottom-right
   - Try "Test Connection" - should show all green ✅
   - Try "Test Database" operations

## 🚀 Next Steps After Database Setup

### 1. Authentication Setup
You'll need to implement user authentication:
- Sign up/Sign in forms
- Email verification (optional)
- Password reset functionality

### 2. Storage Setup (Optional)
For file uploads, you may need to:
- Create storage bucket: `chat-files`
- Configure storage policies
- Enable file upload features

### 3. Real-time Features (Optional)
To enable live chat updates:
- Uncomment real-time lines in schema
- Configure real-time subscriptions

## 🆘 Troubleshooting

### If Tables Still Don't Exist:
1. **Check SQL execution**: Look for errors in SQL Editor
2. **Verify project**: Ensure you're in the right Supabase project
3. **Check permissions**: Ensure you have admin access to the project

### If RLS Blocks Access:
1. **Authenticate first**: Users must be logged in to access data
2. **Check policies**: Verify RLS policies allow your operations
3. **Test with service role**: Use service role key for admin operations (backend only)

### Common Errors:
- `"No API key found"` → Check environment variables
- `"Table not found"` → Run the schema SQL
- `"Row Level Security"` → User needs to be authenticated
- `"Permission denied"` → Check RLS policies

## 📞 Need Help?

If you encounter issues:
1. Check the browser console for detailed error messages
2. Verify your `.env` file has correct Supabase credentials
3. Ensure the schema SQL ran without errors
4. Test the debug panel for real-time diagnostics

---

**🎯 Goal**: Get all tables created so your chat application can store and retrieve data properly!