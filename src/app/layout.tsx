import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import "./globals.css";

import type { Metadata, Viewport } from "next";
import { MotionProvider } from "@/components/Motion";
import { PwaRegistrar } from "@/components/PwaRegistrar";
import { I18nProvider } from "@/lib/i18n";
import { readDb } from "@/lib/db/store";
import { DEFAULT_SETTINGS } from "@/lib/db/seed";
import { siteUrl } from "@/lib/utils";

export const viewport: Viewport = {
  themeColor: "#024A86",
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata(): Promise<Metadata> {
  let settings = DEFAULT_SETTINGS;
  try {
    const db = await readDb();
    settings = db.settings;
  } catch {
    // Fallback cleanly during isolated static builds
  }
  const seo = settings.seo;
  const base = siteUrl("");
  return {
    metadataBase: new URL(base),
    title: {
      default: `${seo.site_title} — From Local Voices to Global Impact`,
      template: `%s | ${seo.site_title}`,
    },
    description: seo.default_description,
    keywords: seo.keywords,
    authors: [{ name: "WE RISE VOICES" }, { name: settings.parent_org.name }],
    openGraph: {
      type: "website",
      locale: "en_NG",
      siteName: seo.site_title,
      title: `${seo.site_title} — From Local Voices to Global Impact`,
      description: seo.default_description,
      images: [
        {
          url: settings.hero.background_image || "/images/hero-voices.jpg",
          width: 1344,
          height: 756,
          alt: "WE RISE VOICES youth advocates in Borno State",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${seo.site_title} — From Local Voices to Global Impact`,
      description: seo.default_description,
      images: [settings.hero.background_image || "/images/hero-voices.jpg"],
    },
    icons: {
      icon: "/brand/wrv-emblem-light.png",
      apple: "/brand/wrv-emblem-light.png",
    },
    manifest: "/manifest.webmanifest",
    appleWebApp: {
      capable: true,
      title: "WE RISE VOICES",
      statusBarStyle: "black-translucent",
    },
  };
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="min-h-screen bg-canvas text-ink antialiased selection:bg-sun-300 selection:text-cobalt-950">
        <PwaRegistrar />
        <MotionProvider>
          <I18nProvider>{children}</I18nProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
