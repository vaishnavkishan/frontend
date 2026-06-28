import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "CuratedTube",
  description: "Discover YouTube videos in a cleaner interface",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full flex flex-col bg-gray-50 text-gray-900">
        <nav className="bg-white border-b border-gray-200 px-6 py-3 flex items-center">
          <Link href="/" className="text-xl font-bold text-red-600 tracking-tight">
            CuratedTube
          </Link>
        </nav>
        {children}
      </body>
    </html>
  );
}
