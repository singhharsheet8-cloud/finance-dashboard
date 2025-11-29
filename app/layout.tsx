import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/navigation/Navbar";

export const metadata: Metadata = {
  title: "Finance Dashboard - Indian Market Insights",
  description: "Comprehensive dashboard for IPOs, Mutual Funds, and Stocks in the Indian market",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <Navbar />
        <main className="pb-16 md:pb-0">{children}</main>
      </body>
    </html>
  );
}
