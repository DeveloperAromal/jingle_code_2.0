import type { Metadata, Viewport } from "next";
import { Geist, Grenze_Gotisch } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const grenzeGotisch = Grenze_Gotisch({
  variable: "--font-grenze-gotisch",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Trim the Tree",
  description:
    "Decorate a 3D Christmas tree in a snowy clearing, then share it with a link.",
};

export const viewport: Viewport = {
  themeColor: "#050d14",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${grenzeGotisch.variable} h-full antialiased`}
    >
      <body>{children}</body>
    </html>
  );
}
