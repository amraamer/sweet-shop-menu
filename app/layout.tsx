import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Free QR Code Food Menu System | Digital Restaurant Menu",
  description: "Production-ready, completely free QR Code Food Menu System built with Next.js 15, Tailwind CSS, and Supabase.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-slate-50 text-slate-900 min-h-screen">
        {children}
      </body>
    </html>
  );
}
