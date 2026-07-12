// Page: Layout-3 (Root Layout)

import type { Metadata, Viewport } from "next";
import { Noto_Sans_KR } from "next/font/google";
import { AppProvider } from "@/components/providers/AppProvider";
import { ApplicationProvider } from "@/components/providers/ApplicationProvider";
import { OnboardingGate } from "@/components/onboarding/OnboardingGate";
import "./globals.css";

const notoSansKr = Noto_Sans_KR({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-noto-sans-kr",
  display: "swap",
});

export const metadata: Metadata = {
  title: "집보러GO",
  description: "주거 임장 플랫폼 — 동네가이드와 참여자가 함께하는 임장 경험",
  applicationName: "집보러GO",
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
  themeColor: "#E91E63",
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
    <html lang="ko" className={`${notoSansKr.variable} h-full`}>
      <body className="min-h-full bg-white antialiased">
        <AppProvider>
          <ApplicationProvider>
            <OnboardingGate>{children}</OnboardingGate>
          </ApplicationProvider>
        </AppProvider>
      </body>
    </html>
  );
}
