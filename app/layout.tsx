import type { Metadata, Viewport } from "next";
import { Inter, Poppins } from "next/font/google";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";
import "./globals.css";
import AppShell from "@/components/AppShell";
import { LocaleProvider } from "@/components/LocaleProvider";

const inter = Inter({ subsets: ["latin"], display: "swap", variable: "--font-inter" });
const poppins = Poppins({ subsets: ["latin"], weight: ["600", "700", "800"], display: "swap", variable: "--font-poppins" });

export const metadata: Metadata = {
  title: {
    default: "Tipri AI",
    template: "%s · Tipri AI",
  },
  description:
    "Explore Meghalaya’s traditional knowledge with Tipri AI.",
  applicationName: "Tipri AI",
  appleWebApp: {
    capable: true,
    title: "Tipri AI",
    statusBarStyle: "default",
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#126b4b",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`min-h-dvh antialiased ${inter.variable} ${poppins.variable}`}>
        <LocaleProvider>
          <AppShell>{children}</AppShell>
        </LocaleProvider>
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
