import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ToastContainer } from "@/components/ui/Toast";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "DinHaoHoc - Học tiếng Anh trực tuyến",
    template: "%s | DinHaoHoc",
  },
  description: "Nền tảng học tiếng Anh trực tuyến hàng đầu Việt Nam với các khóa học chất lượng cao từ cơ bản đến nâng cao.",
  keywords: ["học tiếng Anh", "khóa học tiếng Anh online", "IELTS", "TOEIC", "giao tiếp tiếng Anh"],
  authors: [{ name: "DinHaoHoc" }],
  creator: "DinHaoHoc",
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <Header />
        <div className="min-h-[calc(100vh-64px)]">{children}</div>
        <Footer />
        <ToastContainer />
      </body>
    </html>
  );
}
