import type { SiteImages, SiteSettings } from "./types";

export const DEFAULT_SITE_IMAGES: SiteImages = {
  hero_background: "/images/hero-voices.jpg",
  hero_spotlight: "/images/recording.jpg",
  home_storytelling: "/images/storytelling.jpg",
  home_workshop: "/images/workshop.jpg",
  home_dialogue: "/images/dialogue.jpg",
  about_banner: "/images/dialogue.jpg",
  support_banner: "/images/mentorship.jpg",
  default_media_thumbnail: "/images/studio.jpg",
  default_programme_cover: "/images/borno-sunrise.jpg",
};

export interface SiteImageSlotMeta {
  key: keyof SiteImages;
  label: string;
  location: string;
  description: string;
  defaultPath: string;
  replacesLegacyPath?: string;
  aspectHint: string;
}

export const SITE_IMAGE_SLOTS: SiteImageSlotMeta[] = [
  {
    key: "hero_background",
    label: "Homepage Hero Background",
    location: "Homepage · Top Hero Banner",
    description: "Main full-width background photograph welcoming visitors on the homepage.",
    defaultPath: "/images/hero-voices.jpg",
    replacesLegacyPath: "/images/hero-voices.jpg",
    aspectHint: "Wide landscape (16:9)",
  },
  {
    key: "hero_spotlight",
    label: "Homepage Hero Video Card Fallback",
    location: "Homepage · Hero Digital Media Card",
    description: "Thumbnail shown in the hero spotlight card when no featured video thumbnail is set.",
    defaultPath: "/images/recording.jpg",
    replacesLegacyPath: "/images/recording.jpg",
    aspectHint: "Landscape / Square",
  },
  {
    key: "home_storytelling",
    label: "Homepage Collage — Main Photo (Storytelling)",
    location: "Homepage · Who We Are (Large Left Photo)",
    description: "Primary editorial photograph in the homepage introduction collage.",
    defaultPath: "/images/storytelling.jpg",
    replacesLegacyPath: "/images/storytelling.jpg",
    aspectHint: "Landscape (4:3)",
  },
  {
    key: "home_workshop",
    label: "Homepage Collage — Youth Workshop Photo",
    location: "Homepage · Who We Are (Top-Right Photo)",
    description: "Secondary vertical/square photograph beside the main storytelling photo.",
    defaultPath: "/images/workshop.jpg",
    replacesLegacyPath: "/images/workshop.jpg",
    aspectHint: "Square / Portrait",
  },
  {
    key: "home_dialogue",
    label: "Homepage Collage — Community Dialogue Photo",
    location: "Homepage · Who We Are (Bottom-Left Photo)",
    description: "Community dialogue photo next to the Responsible Storytelling card.",
    defaultPath: "/images/dialogue.jpg",
    aspectHint: "Landscape (3:2)",
  },
  {
    key: "about_banner",
    label: "About Us Page — Hero Editorial Photo",
    location: "About Us Page (/about) · Hero Banner",
    description: "Featured photograph displayed alongside the About WE RISE VOICES introduction.",
    defaultPath: "/images/dialogue.jpg",
    replacesLegacyPath: "/images/dialogue.jpg",
    aspectHint: "Landscape (4:3)",
  },
  {
    key: "support_banner",
    label: "Support Our Work Page — Hero Photo",
    location: "Support Page (/support) · Hero Banner",
    description: "Featured collaboration and mentorship photograph on the Support Our Work page.",
    defaultPath: "/images/mentorship.jpg",
    replacesLegacyPath: "/images/mentorship.jpg",
    aspectHint: "Landscape (4:3)",
  },
  {
    key: "default_media_thumbnail",
    label: "Default Media & Video Thumbnail Fallback",
    location: "Media Centre, Homepage Video Showcase, LGA & Advocate Pages",
    description: "Shown whenever a video or story does not have its own uploaded thumbnail.",
    defaultPath: "/images/studio.jpg",
    replacesLegacyPath: "/images/studio.jpg",
    aspectHint: "Widescreen (16:9)",
  },
  {
    key: "default_programme_cover",
    label: "Default Programme & Gallery Cover Fallback",
    location: "Programmes, Programme Details & Gallery Cards",
    description: "Shown whenever a programme or photo gallery does not have its own cover image.",
    defaultPath: "/images/borno-sunrise.jpg",
    replacesLegacyPath: "/images/borno-sunrise.jpg",
    aspectHint: "Widescreen (16:9)",
  },
];

export function resolveSiteImages(settings?: Partial<SiteSettings> | null): SiteImages {
  const raw = settings?.images;
  const heroBg =
    settings?.hero?.background_image ||
    raw?.hero_background ||
    DEFAULT_SITE_IMAGES.hero_background;
  return {
    hero_background: heroBg,
    hero_spotlight: raw?.hero_spotlight || DEFAULT_SITE_IMAGES.hero_spotlight,
    home_storytelling: raw?.home_storytelling || DEFAULT_SITE_IMAGES.home_storytelling,
    home_workshop: raw?.home_workshop || DEFAULT_SITE_IMAGES.home_workshop,
    home_dialogue: raw?.home_dialogue || DEFAULT_SITE_IMAGES.home_dialogue,
    about_banner: raw?.about_banner || DEFAULT_SITE_IMAGES.about_banner,
    support_banner: raw?.support_banner || DEFAULT_SITE_IMAGES.support_banner,
    default_media_thumbnail:
      raw?.default_media_thumbnail || DEFAULT_SITE_IMAGES.default_media_thumbnail,
    default_programme_cover:
      raw?.default_programme_cover || DEFAULT_SITE_IMAGES.default_programme_cover,
  };
}

export function isAiDefaultImage(url: string | null | undefined): boolean {
  if (!url) return true;
  return url.startsWith("/images/");
}
