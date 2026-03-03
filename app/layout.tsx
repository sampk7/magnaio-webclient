import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { PolyfillProvider } from "@/components/providers/PolyfillProvider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "MagnaIO Controller",
  description: "Enterprise POS device monitoring and remote control",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <PolyfillProvider>{children}</PolyfillProvider>
      </body>
    </html>
  );
}
