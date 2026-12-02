import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";
import NextTopLoader from 'nextjs-toploader';
import { Toaster } from "sonner";
import { SupabaseAuthProvider } from "@/components/Shared/SupabaseAuthProvider";

const outfit = Outfit({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Jai's Vape Shop",
  description: "Shop premium vapes, pods, and accessories at Jai's Vape Shop.",
};


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${outfit.className}`}
      >
        <SupabaseAuthProvider>
          <NextTopLoader color="#000" />
          <Toaster position="top-center" />
        {children}
        </SupabaseAuthProvider>
      </body>
    </html>
  );
}
