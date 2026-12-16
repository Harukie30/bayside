import type { Metadata, Viewport } from "next";
import { Geist_Mono, Figtree } from "next/font/google";
import "./globals.css";
import { PwaRegister } from "@/components/pwa-register";
import { ToasterProvider } from "@/components/toaster-provider";
import { cn } from "@/lib/utils";

const figtree = Figtree({ subsets: ["latin"], variable: "--font-sans" });

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Abella Bayside Boarding House",
  description:
    "Track rooms, tenants, rent, and additional charges for Abella Bayside Boarding House.",
  applicationName: "Abella",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Abella",
  },
  formatDetection: {
    telephone: false,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#0b3b54" },
    { media: "(prefers-color-scheme: dark)", color: "#0b3b54" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={cn(
        "h-full overflow-x-hidden",
        "antialiased",
        geistMono.variable,
        "font-sans",
        figtree.variable
      )}
    >
      <body className="flex min-h-full min-w-0 flex-col overflow-x-hidden">
        <ToasterProvider>
          <PwaRegister />
          {children}
        </ToasterProvider>
      </body>
    </html>
  );
}
