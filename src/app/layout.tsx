import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

const hanken = localFont({
  src: "./fonts/HankenGrotesk-VF.ttf",
  variable: "--font-hanken",
  weight: "100 900",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.natynext.com"),
  title: { default: "NATY: websites, built in the open", template: "%s · NATY" },
  description:
    "A six-person studio in Jakarta. See the price first, approve every page in Figma, and talk directly to the people building your site.",
  openGraph: { siteName: "NATY", type: "website" },
};

export const viewport: Viewport = { themeColor: "#0b0b0c" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={hanken.variable}>
      <body>{children}</body>
    </html>
  );
}
