import type { Metadata, Viewport } from "next";
import "./globals.css";
import PrefsProvider from "@/lib/PrefsProvider";
import { ToastProvider } from "@/components/ui/groundwork";

export const metadata: Metadata = {
  title: "FairTest — High-Integrity Assessment & In-Browser AI Proctoring",
  description:
    "Token-driven, editorial-grade proctored assessment system. P2P WebRTC inspect streams, MediaPipe client-side AI proctoring, deterministic seeded shuffle, and Linear navigation enforcement.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "FairTest",
  },
  icons: {
    icon: "/favicon.ico",
  },
};

export const viewport: Viewport = {
  themeColor: "#0c0d0c",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full scroll-smooth">
      <head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
      </head>
      <body className="min-h-full flex flex-col bg-bg text-ink selection:bg-accent selection:text-accent-ink antialiased">
        <PrefsProvider>
          <ToastProvider>{children}</ToastProvider>
        </PrefsProvider>
      </body>
    </html>
  );
}
