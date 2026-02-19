import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Nav } from "@/components/Nav";
import { EntriesProvider } from "@/components/EntriesProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Training Tracker | Half Marathon & AI Upskilling",
  description: "Daily training and upskilling tracker — Whoop-style",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${geistSans.variable} ${geistMono.variable} font-sans antialiased`}>
        <EntriesProvider>
        <div className="min-h-dvh flex flex-col bg-whoop-bg">
          <main className="flex-1 pb-20">{children}</main>
          <Nav />
        </div>
      </EntriesProvider>
      </body>
    </html>
  );
}
