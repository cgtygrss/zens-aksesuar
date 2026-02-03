import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { TRPCProvider } from "@/lib/trpc/client";
import { AuthProvider } from "@/components/providers";

// Modern Sans-serif Font
const inter = Inter({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Zens Aksesuar | Modüler Takı",
    template: "%s | Zens Aksesuar",
  },
  description: "Parçala, Birleştir, Kendin Ol. Premium modüler takı e-ticaret platformu.",
  keywords: ["takı", "aksesuar", "modüler takı", "yüzük", "kolye", "bileklik"],
  authors: [{ name: "Zens Aksesuar" }],
  openGraph: {
    type: "website",
    locale: "tr_TR",
    url: "https://zensaksesuar.com",
    siteName: "Zens Aksesuar",
    title: "Zens Aksesuar | Modüler Takı",
    description: "Parçala, Birleştir, Kendin Ol. Premium modüler takı e-ticaret platformu.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" suppressHydrationWarning>
      <body className={`${inter.variable} ${inter.className} antialiased bg-background text-foreground`}>
        <AuthProvider>
          <TRPCProvider>{children}</TRPCProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
