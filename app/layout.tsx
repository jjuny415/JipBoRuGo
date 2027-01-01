// Page: Layout-3 (Root Layout)

import type { Metadata, Viewport } from "next";
import { Jua, Noto_Sans_KR } from "next/font/google";
import { AppProvider } from "@/components/providers/AppProvider";
import { ApplicationProvider } from "@/components/providers/ApplicationProvider";
import { OnboardingGate } from "@/components/onboarding/OnboardingGate";
import "./globals.css";

const notoSansKr = Noto_Sans_KR({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-sans-kr",
  display: "swap",
});

const jua = Jua({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-jua",
  display: "swap",
});

export const metadata: Metadata = {
  title: "집보러GO",
  description: "동네 경험·투어 플랫폼 — 동네 선배와 함께 걷는 라이프 체험",
  applicationName: "집보러GO",
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon.svg", type: "image/svg+xml" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "집보러GO",
  },
  formatDetection: {
    telephone: false,
  },
};

export const viewport: Viewport = {
  themeColor: "#FF5A1F",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className={`${notoSansKr.variable} ${jua.variable} h-full`}>
      <body className="min-h-full bg-background antialiased">
        <AppProvider>
          <ApplicationProvider>
            <OnboardingGate>{children}</OnboardingGate>
          </ApplicationProvider>
        </AppProvider>
      </body>
    </html>
  );
}
