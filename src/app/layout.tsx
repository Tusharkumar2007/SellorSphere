import { AppShell } from "@/components/AppShell";
import {
  getCachedSiteSettings,
  getCurrentUserProfile,
  getSiteSettings,
} from "@/lib/data";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { connection } from "next/server";
import { ReactNode, Suspense } from "react";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getCachedSiteSettings();
  const brand = settings.brand_name || "SellorSphere";

  return {
    title: `${brand} | Scale Your E-Commerce Brand Across India`,
    description:
      "Luxury minimal marketplace management services and practitioner-led workshops for Amazon, Flipkart, Meesho, Shopsy, Myntra, and Nykaa sellers.",
    ...(settings.logo_url
      ? {
          icons: {
            icon: settings.logo_url,
          },
        }
      : {}),
  };
}

async function ShellWithData({ children }: { children: ReactNode }) {
  await connection();
  const [siteSettings, userProfile] = await Promise.all([
    getSiteSettings(),
    getCurrentUserProfile(),
  ]);

  return (
    <AppShell userProfile={userProfile} siteSettings={siteSettings}>
      {children}
    </AppShell>
  );
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-white text-[#1F2933]">
        <Suspense
          fallback={
            <div className="flex min-h-screen flex-col bg-white text-[#1F2933]">
              <header className="sticky top-0 z-30 h-16 border-b border-[#E5E0D8] bg-white" />
              <main className="flex-1">{children}</main>
            </div>
          }
        >
          <ShellWithData>{children}</ShellWithData>
        </Suspense>
      </body>
    </html>
  );
}
