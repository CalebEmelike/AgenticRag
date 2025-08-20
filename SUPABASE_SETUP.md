# Supabase Integration Setup Guide

This guide will help you set up Supabase as the database and authentication provider for your CeeAi chat application.

## 🚀 Quick Start

### 1. Create a Supabase Project

1. Go to [https://supabase.com](https://supabase.com)
2. Sign up or log in to your account
3. Click "New Project"
4. Choose your organization
5. Fill in your project details:
   - **Name**: `ceeai-chat` (or your preferred name)
   - **Database Password**: Choose a strong password
   - **Region**: Select the region closest to your users
6. Click "Create new project"

### 2. Get Your Project Credentials

1. Once your project is created, go to **Settings** > **API**
2. Copy the following values:
   - **Project URL** (something like `https://xxxxx.supabase.co`)
   - **anon public** key (starts with `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`)

### 3. Configure Environment Variables

1. In your frontend directory (`frontend/agenticrag/`), create a `.env` file:
   ```bash
   cp .env.example .env
   ```

2. Edit the `.env` file and add your Supabase credentials:
   ```env
   REACT_APP_SUPABASE_URL=https://your-project-id.supabase.co
   REACT_APP_SUPABASE_ANON_KEY=your-anon-key-here
   ```

### 4. Set Up Database Schema

1. In your Supabase dashboard, go to **SQL Editor**
2. Copy the contents of `supabase-schema.sql` from your project root
3. Paste it into the SQL Editor and click **Run**

This will create:
- User profiles table
- Chat sessions table
- Messages table
- File uploads table
- Row Level Security (RLS) policies
- Necessary indexes and triggers

### 5. Configure Authentication

1. In your Supabase dashboard, go to **Authentication** > **Settings**
2. Configure the following settings:

#### Site URL
- **Site URL**: `http://localhost:3000` (for development)
- For production, use your actual domain

#### Redirect URLs
Add these URLs to allow redirects after authentication:
- `http://localhost:3000/chat`
- `http://localhost:3000/login`
- `http://localhost:3000/signup`

#### Email Templates (Optional)
Customize the email templates for:
- Confirm signup
- Reset password
- Magic link

### 6. Set Up Storage (Optional)

If you want to enable file uploads:

1. Go to **Storage** in your Supabase dashboard
2. Create a new bucket:
   - **Name**: `chat-files`
   - **Public**: `false` (private bucket)
3. Set up storage policies by running the commented SQL in `supabase-schema.sql`

### 7. Test the Integration

1. Start your React development server:
   ```bash
   cd frontend/agenticrag
   npm start
   ```

2. Open `http://localhost:3000`
3. Try signing up with a new account
4. Check your Supabase dashboard to see the new user in **Authentication** > **Users**

## 📋 Features Included

### ✅ Authentication
- Email/password signup and login
- Automatic user profile creation
- Session management
- Password reset functionality
- Real-time auth state changes

### ✅ Database
- User profiles with metadata
- Chat sessions management
- Message history storage
- File upload tracking
- Row Level Security (RLS)

### ✅ Real-time Features
- Live message updates
- Session synchronization
- Auth state changes

### ✅ File Storage
- Secure file uploads
- User-specific file access
- Automatic cleanup

## 🔧 Configuration Options

### Email Confirmation

By default, Supabase requires email confirmation for new signups. To disable this:

1. Go to **Authentication** > **Settings**
2. Turn off "Enable email confirmations"

### Custom Email Provider

To use a custom email provider (recommended for production):

1. Go to **Authentication** > **Settings** > **SMTP Settings**
2. Configure your SMTP provider (SendGrid, Mailgun, etc.)

### Social Authentication

To add social login providers:

1. Go to **Authentication** > **Providers**
2. Enable and configure providers like Google, GitHub, etc.
3. Update your login component to include social login buttons

## 🛠️ Development Tips

### Database Migrations

For schema changes, use Supabase CLI:

```bash
# Install Supabase CLI
npm install -g supabase

# Login to Supabase
supabase login

# Link your project
supabase link --project-ref your-project-id

# Generate migration
supabase db diff --schema public
```

### Local Development

For local development with Supabase:

```bash
# Start local Supabase
supabase start

# Use local environment variables
REACT_APP_SUPABASE_URL=http://localhost:54321
REACT_APP_SUPABASE_ANON_KEY=your-local-anon-key
```

### Debugging

1. **Check browser console** for authentication errors
2. **Monitor Supabase logs** in the dashboard
3. **Use Supabase SQL Editor** to query data directly
4. **Enable RLS debugging** in your policies

## 🔒 Security Best Practices

### Row Level Security (RLS)
- ✅ Enabled on all tables
- ✅ Users can only access their own data
- ✅ Policies prevent unauthorized access

### Environment Variables
- ✅ API keys stored in environment variables
- ✅ No secrets in client-side code
- ✅ Different keys for development/production

### File Storage
- ✅ Private bucket with user-specific access
- ✅ File size and type restrictions
- ✅ Automatic cleanup of orphaned files

## 🚀 Production Deployment

### Environment Variables
Set these in your production environment:
```env
REACT_APP_SUPABASE_URL=https://your-project-id.supabase.co
REACT_APP_SUPABASE_ANON_KEY=your-production-anon-key
```

### Site URL Configuration
Update your Supabase project settings:
- **Site URL**: `https://yourdomain.com`
- **Redirect URLs**: Add your production URLs

### Database Backups
Enable automatic backups in your Supabase project settings.

## 📚 Additional Resources

- [Supabase Documentation](https://supabase.com/docs)
- [Supabase React Tutorial](https://supabase.com/docs/guides/getting-started/tutorials/with-react)
- [Row Level Security Guide](https://supabase.com/docs/guides/auth/row-level-security)
- [Supabase CLI Reference](https://supabase.com/docs/reference/cli)

## 🆘 Troubleshooting

### Common Issues

1. **"Invalid API key" error**
   - Check your environment variables
   - Ensure `.env` file is in the correct location
   - Restart your development server

2. **"Row Level Security policy violation" error**
   - Check your RLS policies
   - Ensure user is authenticated
   - Verify policy conditions

3. **Email confirmation not working**
   - Check SMTP settings
   - Verify redirect URLs
   - Check spam folder

4. **File upload errors**
   - Ensure storage bucket exists
   - Check storage policies
   - Verify file size limits

### Getting Help

- [Supabase Discord Community](https://discord.supabase.com/)
- [Supabase GitHub Discussions](https://github.com/supabase/supabase/discussions)
- [Stack Overflow](https://stackoverflow.com/questions/tagged/supabase)

---

**Next Steps**: After completing this setup, your application will have a fully functional authentication system with persistent chat history and file upload capabilities powered by Supabase!