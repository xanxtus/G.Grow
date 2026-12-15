import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GazdaGrow – Pályázatok és agrárhírek",
  description: "A legfontosabb mezőgazdasági hírek, pályázati lehetőségek és határidők egy helyen.",
  manifest: "/manifest.json",
  icons: { icon: [{ url: "/icon.svg", type: "image/svg+xml" }], apple: "/icon.svg" }
};

export const viewport: Viewport = {
  themeColor: "#3a3f25",
  width: "device-width",
  initialScale: 1
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="hu">
      <body>{children}</body>
    </html>
  );
}