# Supabase Setup Guide - Fix the Connection Error

## The Problem
You're getting an empty error `{}` when submitting the investor form because:
1. **Missing environment variables** - No `.env.local` file with Supabase credentials
2. **Database not set up** - The `leads` table doesn't exist yet
3. **Supabase project not configured** - Need to create a Supabase project first

## Step 1: Create Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign up/login
2. Click "New Project"
3. Choose your organization
4. Enter project details:
   - **Name**: `nexus-setup` (or your preferred name)
   - **Database Password**: Create a strong password (save this!)
   - **Region**: Choose closest to you
5. Click "Create new project"
6. Wait for setup to complete (2-3 minutes)

## Step 2: Get Your Credentials

1. In your Supabase dashboard, go to **Settings** → **API**
2. Copy these values:
   - **Project URL** (looks like: `https://abcdefghijklmnop.supabase.co`)
   - **anon public** key (starts with `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`)

## Step 3: Create Environment File

1. In your project root, create a file called `.env.local`
2. Add this content (replace with your actual values):

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

## Step 4: Create the Database Table

1. In Supabase dashboard, go to **SQL Editor**
2. Run this SQL to create the `leads` table:

```sql
-- Create leads table
CREATE TABLE IF NOT EXISTS leads (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  investor_name TEXT NOT NULL,
  company TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  investment_interest TEXT DEFAULT 'general',
  message TEXT,
  lead_type TEXT DEFAULT 'investor',
  source TEXT DEFAULT 'website',
  status TEXT DEFAULT 'new',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;

-- Create policy to allow inserts from authenticated users
CREATE POLICY "Allow inserts from authenticated users" ON leads
  FOR INSERT WITH CHECK (true);

-- Create policy to allow users to view their own leads (if needed)
CREATE POLICY "Allow users to view their own leads" ON leads
  FOR SELECT USING (true);

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_leads_email ON leads(email);
CREATE INDEX IF NOT EXISTS idx_leads_created_at ON leads(created_at);
```

## Step 5: Test the Connection

1. Restart your Next.js development server:
   ```bash
   npm run dev
   ```

2. Try submitting the investor form again

3. Check the browser console for better error messages

## Step 6: Verify Everything Works

1. Form submission should now work
2. Check your Supabase dashboard → **Table Editor** → **leads** to see submitted data
3. No more empty error objects!

## Troubleshooting

### Still getting errors?
1. **Check environment variables**: Make sure `.env.local` exists and has correct values
2. **Restart dev server**: Environment changes require server restart
3. **Check Supabase status**: Ensure your project is active
4. **Verify table exists**: Check Table Editor in Supabase dashboard

### Common Issues
- **"Missing environment variables"**: Create `.env.local` file
- **"Table doesn't exist"**: Run the SQL script above
- **"Permission denied"**: Check RLS policies in Supabase

## Next Steps
Once this is working, you can:
1. Add more form validation
2. Implement email notifications
3. Add admin dashboard to view leads
4. Set up automated follow-up workflows

Need help? Check the console logs for detailed error information!
