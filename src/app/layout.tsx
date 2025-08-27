import "./globals.css";
import { createSupabaseServer } from "@/lib/supabase-server";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import PerformanceMonitor from "@/components/PerformanceMonitor";
import ServiceWorkerRegistration from "@/components/ServiceWorkerRegistration";
import PerformanceBudget from "@/components/PerformanceBudget";

export const dynamic = "force-dynamic";

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  try {
    const supabase = await createSupabaseServer();
    const { error } = await supabase.auth.getUser();
    
    if (error) {
      // Only log actual errors, not missing sessions
      if (error.message !== 'Auth session missing!') {
        console.error('Supabase auth error:', error.message);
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
        
        {/* Performance optimization meta tags */}
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="theme-color" content="#2563eb" />
        
        {/* Preload critical resources */}
        <link rel="preload" href="/fonts/Inter-Regular.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/Inter-Medium.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/Inter-Bold.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        
        {/* DNS prefetch for external domains */}
        <link rel="dns-prefetch" href="//fonts.googleapis.com" />
        <link rel="dns-prefetch" href="//fonts.gstatic.com" />
        
        {/* Manifest for PWA */}
        <link rel="manifest" href="/manifest.json" />
        
        {/* Apple touch icons */}
        <link rel="apple-touch-icon" href="/logo.png" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        
        {/* Performance hints */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        
        {/* Critical CSS inlining would go here in production */}
        <style dangerouslySetInnerHTML={{
          __html: `
            /* Critical CSS for above-the-fold content */
            .critical-hidden { opacity: 0; }
            .critical-visible { opacity: 1; transition: opacity 0.3s ease-in; }
          `
        }} />
      </head>
      <body>
        <ErrorBoundary>
          {children}
          <PerformanceMonitor />
          <ServiceWorkerRegistration />
          <PerformanceBudget />
        </ErrorBoundary>
      </body>
    </html>
  );
}