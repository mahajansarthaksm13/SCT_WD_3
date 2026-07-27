import type { Metadata } from "next";
import { Comfortaa, Jost } from "next/font/google";
import "./globals.css";
import { Backdrop } from "@/components/ui/Backdrop";

/* Type system — the reference pairing, and only these two faces.
   · Comfortaa — the primary, standing in for the Bauhaus face. The same
     construction: monoline strokes, bowls drawn as true circles, a
     single-storey 'a', and terminals cut square to the curve. It carries
     titles, running copy, names, controls and the marks.
   · Jost      — the secondary, and a direct Futura revival, used in the one
     slot the reference gives it: the small tracked caption sitting under the
     title. Geometric caps at wide tracking is Futura's signature setting, so
     that is exactly how it is set below.

   No third family. */

const displayFont = Comfortaa({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const captionFont = Jost({
  variable: "--font-caption",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Tic-Tac-Toe",
  description:
    "Two-player and unbeatable-AI tic-tac-toe with an animated flow, score persistence, and full keyboard accessibility.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${displayFont.variable} ${captionFont.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        {/* Mounted once here, so every screen inherits it and it never
            remounts across phase transitions. */}
        <Backdrop />
        {children}
      </body>
    </html>
  );
}
