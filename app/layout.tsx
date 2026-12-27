import type { Metadata } from "next";
import { Cairo } from "next/font/google";
import "./globals.css";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "جولد - Gold | منيو الحلويات الإلكتروني",
  description: "المنيو الإلكتروني الرسمي لمحل حلويات جولد - Gold للحلويات الشرقية والغربية وتورتات المناسبات.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" className={cairo.className}>
      <body className="bg-amber-50/30 text-slate-900 min-h-screen antialiased">
        {children}
      </body>
    </html>
  );
}
