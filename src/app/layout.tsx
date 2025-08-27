import "./globals.css";
import { createSupabaseServer } from "@/lib/supabase-server";
import { ErrorBoundary } from "@/components/ErrorBoundary";

export const dynamic = "force-dynamic";

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  try {
    const supabase = await createSupabaseServer();
    if (supabase) {
      const { error } = await supabase.auth.getUser();
    
      if (error) {
        // Only log actual errors, not missing sessions
        if (error.message !== 'Auth session missing!') {
          console.error('Supabase auth error:', error.message);
        }
      }
    }
  } catch (error) {
    console.error('Failed to initialize Supabase:', error);
  }

  return (
    <html lang="en">
      <head>
        <title>CloudHangar Nexus - Aviation Compliance Platform</title>
        <meta name="description" content="CloudHangar Nexus delivers a Workspace for Aviation Teams that guarantees compliance" />
        <link rel="icon" href="/logo.png" type="image/png" />
      </head>
      <body>
        <ErrorBoundary>
          {children}
        </ErrorBoundary>
      </body>
    </html>
  );
}