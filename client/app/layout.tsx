import SpotLights from "@/components/SpotLights";
import { Toaster } from "react-hot-toast";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import SettingsManager from "@/components/SettingsManager";
import PullToRefreshWrapper from "@/components/PullToRefreshWrapper";
import AuthRedirect from "@/components/AuthRedirect";
import type { Metadata, Viewport } from "next";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: "PQU – Listen. Feel. Share.",
  description: "Listen. Feel. Share. A social music space for silent emotional expression.",
  keywords: [
    "social music app",
    "mood sharing with songs",
    "emotional music app",
    "music-based community",
    "listen feel share",
    "PQU app",
    "share your mood",
  ],
  authors: [{ name: "PQU" }],
  creator: "PQU",
  publisher: "PQU",
  openGraph: {
    title: "PQU – Listen. Feel. Share.",
    description:
      "Share your emotions through songs. Connect with a community that listens beyond the lyrics.",
    type: "website",
    images: [
      {
        url: "/pqu-croped.png",
        width: 1200,
        height: 630,
        alt: "PQU - Listen. Feel. Share.",
      },
      {
        url: "/pqu_playlist.png",
        width: 1200,
        height: 630,
        alt: "PQU Playlist - Share your emotions through music",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "PQU – Listen. Feel. Share.",
    description:
      "Share your emotions through songs. Connect with a community that listens beyond the lyrics.",
    images: ["/pqu-croped.png"],
  },
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  icons: {
    icon: "/pqu-croped.png",
    shortcut: "/pqu-croped.png",
    apple: "/pqu-croped.png",
  },
  robots: {
    index: true,
    follow: true,
  },
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "PQU",
    startupImage: "/pqu-croped.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        style={{ backgroundColor: "#172b4d" }}
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
        suppressHydrationWarning={true}
      >
        <SpotLights>
          <SettingsManager />
          <AuthRedirect />
          <PullToRefreshWrapper>
            <div className="w-full min-h-screen h-screen-safe overflow-y-auto">
              {children}
              <Toaster
                position="top-right"
                toastOptions={{
                  style: {
                    background: "#1e293b",
                    color: "#fff",
                    border: "1px solid rgba(255, 255, 255, 0.1)",
                  },
                  success: {
                    iconTheme: {
                      primary: "#10b981",
                      secondary: "#fff",
                    },
                  },
                  error: {
                    iconTheme: {
                      primary: "#ef4444",
                      secondary: "#fff",
                    },
                  },
                }}
              />
            </div>
          </PullToRefreshWrapper>
        </SpotLights>
      </body>
    </html>
  );
}
