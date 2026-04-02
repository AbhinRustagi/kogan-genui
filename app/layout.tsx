import type { Metadata } from "next";
import { Figtree, JetBrains_Mono } from "next/font/google";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kogan AI Concierge",
  description:
    "Generative UI shopping concierge — find the perfect product through conversation",
};

const figtree = Figtree({
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  weight: "400",
  variable: "--jetbrains-mono",
});

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head></head>
      <body className={`${figtree.className} ${jetbrainsMono.variable}`}>
        {children}
      </body>
    </html>
  );
}
