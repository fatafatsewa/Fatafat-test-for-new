import type { Metadata, Viewport } from "next";
import "./globals.css";

export const viewport: Viewport = { width: "device-width", initialScale: 1, maximumScale: 5 };

export const metadata: Metadata = {
  title: "Fatafat Sewa | Shop Electronics on Easy EMI",
  description: "Shop smartphones, laptops, gadgets and home appliances at Fatafat Sewa Nepal. Explore easy EMI and exchange options.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
