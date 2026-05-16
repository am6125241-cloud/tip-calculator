import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Tip Calculator - Split Tips Effortlessly",
  description: "A mobile-first tip calculator that helps restaurant staff and group diners split tips quickly and accurately based on service quality.",
  keywords: ["tip calculator", "split tip", "restaurant", "group dining", "bill split"],
  authors: [{ name: "Tip Calculator" }],
  icons: {
    icon: "https://z-cdn.chatglm.cn/z-ai/static/logo.svg",
  },
  openGraph: {
    title: "Tip Calculator",
    description: "Split tips effortlessly among your group",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Tip Calculator",
    description: "Split tips effortlessly among your group",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
