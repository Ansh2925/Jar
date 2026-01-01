import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import NavBar from "../components/ui/NavBar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Gratify - Your Digital Gratitude Jar",
  description: "Transform your daily moments of gratitude into beautiful, interactive 3D experiences. Build a habit of appreciation with your personal gratitude jar.",
  keywords: ["gratitude", "journal", "3D", "mindfulness", "appreciation", "habit"],
  authors: [{ name: "Gratify Team" }],
  openGraph: {
    title: "Gratify - Your Digital Gratitude Jar",
    description: "Transform your daily moments of gratitude into beautiful, interactive 3D experiences.",
    type: "website",
    locale: "en_US",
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
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <NavBar />
        <main>
          {children}
        </main>
      </body>
    </html>
  );
}
