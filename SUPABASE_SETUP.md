# Supabase Setup Guide

## What I just created:

1. **`src/lib/supabase-server.ts`** - Server-side Supabase client for use in Server Components and API routes
2. **`src/lib/supabase-client.ts`** - Client-side Supabase client for use in Client Components

## Next steps to get Supabase working:

### 1. Create a `.env.local` file in your project root:
```bash
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
```

### 2. Get your Supabase credentials:
- Go to [supabase.com](https://supabase.com) and create a new project
- In your project dashboard, go to Settings → API
- Copy the "Project URL" and "anon public" key
- Paste them in your `.env.local` file

### 3. What these files do:

- **`supabase-server.ts`**: Creates a Supabase client that works on the server side (for authentication, database queries in Server Components)
- **`supabase-client.ts`**: Creates a Supabase client that works in the browser (for real-time subscriptions, client-side auth)

### 4. How it's used in your layout:
Your `layout.tsx` now works because it can import `createSupabaseServer()` and use it to check if a user is authenticated.

## The error is now fixed! 🎉

Your layout should work without import errors once you add the environment variables.
