import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "I'm ur Biny — Teman Pilah Sampahmu",
  description:
    "Kenali dan pilah sampah dengan cara yang menyenangkan bersama Biny, asisten pemilah sampah berbasis AI.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
