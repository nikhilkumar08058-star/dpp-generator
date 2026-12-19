import type { Metadata, Viewport } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "DPP Generator — Study Point Akbarnagar",
  description: "Class 10 Maths DPP Generator: Bihar Board + NCERT, Hindi medium, no-repeat verified questions.",
  manifest: "/manifest.webmanifest",
};
export const viewport: Viewport = { themeColor: "#0A2E6E", width: "device-width", initialScale: 1 };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="hi">
      <body>{children}</body>
    </html>
  );
}
