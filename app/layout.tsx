import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Suspense } from "react";
import { AppChrome } from "@/components/AppChrome";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "MONOLITH — Voice notes",
  description: "Capture voice, get structured notes with AI",
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} dark h-full antialiased`}>
      <body className="min-h-full font-sans">
        <Suspense
          fallback={
            <div className="app-backdrop min-h-dvh bg-background" />
          }
        >
          <AppChrome>{children}</AppChrome>
        </Suspense>
      </body>
    </html>
  );
}
