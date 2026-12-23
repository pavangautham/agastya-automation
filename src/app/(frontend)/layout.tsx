import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import "./globals.css";
import { getSiteContent } from "@/lib/content";
import { themeBootScript } from "@/lib/theme";
import { plainText } from "@/lib/text";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  style: ["normal", "italic"],
  display: "swap",
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const { brand } = await getSiteContent();
  return {
    title: `${brand.fullName} — ${plainText(brand.tagline)}`,
    description: brand.description,
    // PREVIEW: keep the site out of search engines until launch.
    // Remove (or set index: true) for the public launch.
    robots: { index: false, follow: false },
  };
}

export const viewport: Viewport = {
  themeColor: "#0B0B0A",
  colorScheme: "dark",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const { themePreview } = await getSiteContent();
  return (
    <html lang="en" className={`${cormorant.variable} ${manrope.variable} antialiased`} suppressHydrationWarning>
      <head>
        {/* Before first paint: flag JS support (hero entrance) and apply the chosen theme. */}
        <script dangerouslySetInnerHTML={{ __html: themeBootScript(themePreview.defaultTheme) }} />
      </head>
      {/* suppressHydrationWarning: browser extensions (e.g. ColorZilla) inject attributes on <body> */}
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
