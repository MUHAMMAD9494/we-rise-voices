"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export type Locale = "en" | "ha" | "kr";

export const LOCALE_META: Record<Locale, { short: string; name: string }> = {
  en: { short: "EN", name: "English" },
  ha: { short: "HA", name: "Hausa" },
  kr: { short: "KR", name: "Kanuri" },
};

const DICTIONARY: Record<Locale, Record<string, string>> = {
  en: {
    "nav.home": "Home",
    "nav.about": "About Us",
    "nav.presence": "Geographic Presence",
    "nav.advocates": "Advocates",
    "nav.alumni": "Alumni",
    "nav.programmes": "Programmes",
    "nav.events": "Events",
    "nav.media": "Media & Stories",
    "nav.resources": "Resources",
    "nav.partners": "Partners",
    "nav.support": "Support Our Work",
    "nav.contact": "Contact",
    "nav.verify": "Verify ID Card",
    "nav.join": "Become an Advocate",
    "nav.menu": "Menu",
    "cta.discover": "Discover Our Work",
    "cta.advocates": "Meet Our Advocates",
    "cta.support": "Support Our Work",
    "cta.partner": "Partner With Us",
    "cta.join": "Apply as an Advocate",
    "cta.verify": "Verify an ID Card",
    "map.badge": "27 Local Government Areas",
    "map.level.borno": "Borno State",
    "map.level.northeast": "North-East",
    "map.level.national": "National View",
    "map.legend.active": "Active Advocates",
    "map.legend.developing": "Developing Coverage",
    "map.legend.none": "Not Yet Covered",
    "map.cta": "Meet Advocates in This LGA",
    "map.search": "Search any of the 27 LGAs…",
    "map.lead": "Lead Advocate",
    "map.additional": "Additional Advocates",
    "map.count": "Registered Advocates",
    "map.status": "Coverage Status",
    "home.missionTitle": "Our Mission",
    "home.visionTitle": "Our Vision",
    "home.philosophyEyebrow": "Our Guiding Philosophy",
    "home.valuesTitle": "Our Core Values",
    "verify.label": "Enter Official WE RISE VOICES Credential Code",
    "verify.placeholder": "e.g. WRV-BO-0015 or WRV-ED-0001",
    "verify.button": "Verify ID",
    "verify.checking": "Checking…",
    "verify.verifiedActive": "Officially Verified — Active",
    "verify.verifiedAlumni": "Verified Alumni Credential",
    "verify.withheld": "Credential Withheld / Not Active",
    "verify.inactive": "Credential Inactive",
    "verify.notFound": "No Active Credential Found",
    "verify.viewProfile": "View Official Profile",
    "verify.checkedLive": "Checked live against the WE RISE VOICES official register",
    "events.all": "All Events",
    "events.upcoming": "Upcoming",
    "events.past": "Past & Completed",
    "events.allCategories": "All Categories",
    "events.emptyTitle": "Community Events & Dialogues Schedule",
    "events.emptyDesc":
      "Upcoming town halls, youth advocacy workshops, and community dialogues across Borno State will be published here as soon as dates are confirmed.",
    "events.details": "Details",
    "share.label": "Share This Page",
    "share.copy": "Copy Link",
    "share.copied": "Copied!",
    "whatsapp.eyebrow": "Official WhatsApp Channel",
    "whatsapp.cta": "Join WhatsApp Channel",
    "resources.pressKitBadge": "Official Press & Media Kit",
    "resources.pressKitTitle": "Brand Assets & Institutional Boilerplate",
    "resources.pressKitDesc":
      "Ready-to-use official logos, brand colours, and institutional description for journalists, development partners, universities, and government agencies.",
    "resources.copyBoilerplate": "Copy Official Boilerplate",
    "resources.boilerplateCopied": "Boilerplate Copied!",
    "resources.libraryTitle": "Publications, Reports & Toolkits",
    "resources.librarySubtitle":
      "Download verified annual reports, policy briefs, safeguarding guides, and multilingual youth advocacy resources.",
    "resources.searchPlaceholder": "Search reports, toolkits…",
    "resources.allLanguages": "All Languages",
    "resources.allCategories": "All Categories",
    "resources.emptyTitle": "Publications Library Ready",
    "resources.emptyDesc":
      "Official reports, policy briefs, and multilingual advocacy toolkits uploaded in Admin → Resources will appear here automatically.",
    "resources.noMatchTitle": "No matching documents",
    "resources.noMatchDesc": "Try clearing your category, language, or search filter.",
    "resources.download": "Download",
    "lang.label": "Language",
    "lang.notice": "",
  },
  ha: {
    "nav.home": "Gida",
    "nav.about": "Game Da Mu",
    "nav.presence": "Yankunan Aiki",
    "nav.advocates": "Masu Fafutuka",
    "nav.alumni": "Tsofaffin Mambobi",
    "nav.programmes": "Shirye-Shirye",
    "nav.events": "Taro da Ayyuka",
    "nav.media": "Bidiyo da Labarai",
    "nav.resources": "Takardu da Rahotanni",
    "nav.partners": "Abokan Hulɗa",
    "nav.support": "Taimaki Aikinmu",
    "nav.contact": "Tuntuɓe Mu",
    "nav.verify": "Tabbatar da Katin ID",
    "nav.join": "Shiga Masu Fafutuka",
    "nav.menu": "Shafuka",
    "cta.discover": "Duba Ayyukanmu",
    "cta.advocates": "Sani Masu Fafutuka",
    "cta.support": "Taimaki Aikinmu",
    "cta.partner": "Yi Hulɗa Da Mu",
    "cta.join": "Nemi Zama Mai Fafutuka",
    "cta.verify": "Tabbatar da Katin ID",
    "map.badge": "Ƙananan Hukumomi 27 na Jihar Borno",
    "map.level.borno": "Jihar Borno",
    "map.level.northeast": "Arewa Maso Gabas",
    "map.level.national": "Najeriya Baki Ɗaya",
    "map.legend.active": "Masu Fafutuka Aiki",
    "map.legend.developing": "Ana Ginawa",
    "map.legend.none": "Ba A Fara Ba Tukuna",
    "map.cta": "Duba Masu Fafutuka a Wannan Ƙaramar Hukuma",
    "map.search": "Nemo ƙaramar hukuma (27)…",
    "map.lead": "Jagoran Masu Fafutuka",
    "map.additional": "Sauran Masu Fafutuka",
    "map.count": "Adadin Masu Fafutuka",
    "map.status": "Matsayin Aiki",
    "home.missionTitle": "Manufarmu",
    "home.visionTitle": "Hangemmu",
    "home.philosophyEyebrow": "Ka'idar Aikinmu",
    "home.valuesTitle": "Darajojinmu",
    "verify.label": "Shigar da Lambar Katin ID ta WE RISE VOICES",
    "verify.placeholder": "misali: WRV-BO-0015 ko WRV-ED-0001",
    "verify.button": "Tabbatar da ID",
    "verify.checking": "Ana Dubawa…",
    "verify.verifiedActive": "An Tabbatar da Sahihanci — Yana Aiki",
    "verify.verifiedAlumni": "Tsohon Mai Fafutuka da Aka Tabbatar",
    "verify.withheld": "An Dakatar da Katin / Ba Ya Aiki",
    "verify.inactive": "Katin Ba Ya Aiki",
    "verify.notFound": "Ba A Samu Wannan Lamba Ba",
    "verify.viewProfile": "Duba Cikakken Bayani",
    "verify.checkedLive": "An duba kai tsaye daga rajistar hukuma ta WE RISE VOICES",
    "events.all": "Duk Ayyuka",
    "events.upcoming": "Masu Zuwa",
    "events.past": "Waɗanda Aka Kammala",
    "events.allCategories": "Duk Nau'o'i",
    "events.emptyTitle": "Jadawalin Taro da Tattaunawar Al'umma",
    "events.emptyDesc":
      "Za a wallafa taron matasa, horar da masu fafutuka, da tattaunawar al'umma a Jihar Borno anan da zarar an tabbatar da ranaku.",
    "events.details": "Cikakken Bayani",
    "share.label": "Raba Wannan Shafi",
    "share.copy": "Kwafi Link",
    "share.copied": "An Kwafa!",
    "whatsapp.eyebrow": "Tashar WhatsApp ta Hukuma",
    "whatsapp.cta": "Bi Tashar WhatsApp",
    "resources.pressKitBadge": "Kayan Jarida da Alamar Hukuma",
    "resources.pressKitTitle": "Alamomin Hukuma da Bayanin Ƙungiya",
    "resources.pressKitDesc":
      "Alamomin hukuma, launuka, da bayanin WE RISE VOICES don 'yan jarida, abokan hulɗa, jami'o'i, da hukumomin gwamnati.",
    "resources.copyBoilerplate": "Kwafi Bayanin Hukuma",
    "resources.boilerplateCopied": "An Kwafi Bayani!",
    "resources.libraryTitle": "Rahotanni, Takardu da Jagorori",
    "resources.librarySubtitle":
      "Sauke rahotannin shekara, takardun manufa, ƙa'idojin kare matasa, da jagororin fafutuka cikin harsuna dabam-dabam.",
    "resources.searchPlaceholder": "Nemo rahoto ko takarda…",
    "resources.allLanguages": "Duk Harsuna",
    "resources.allCategories": "Duk Rukunoni",
    "resources.emptyTitle": "Ma'ajiyar Takardu A Shirye Take",
    "resources.emptyDesc":
      "Rahotanni da takardun da aka ɗora ta shafin Gudanarwa za su bayyana anan kai tsaye.",
    "resources.noMatchTitle": "Babu takardar da ta dace",
    "resources.noMatchDesc": "Gwada cire bincike ko zaɓar wani rukuni daban.",
    "resources.download": "Sauke",
    "lang.label": "Harshe",
    "lang.notice": "Harshen Hausa yana aiki — za ka iya canzawa zuwa English (EN) ko Kanuri (KR) a kowane lokaci.",
  },
  kr: {
    "nav.home": "Fato",
    "nav.about": "Kəla Andebe",
    "nav.presence": "Kərwe Cida",
    "nav.advocates": "Kərmai-Kərmai",
    "nav.alumni": "Kərmai Burobe",
    "nav.programmes": "Cidawa",
    "nav.events": "Sammowa",
    "nav.media": "Hawarrabe",
    "nav.resources": "Kakkadəwa",
    "nav.partners": "Sawawa Cida",
    "nav.support": "Bana Andero",
    "nav.contact": "Ande Kəlləgə",
    "nav.verify": "Kati ID Kərtə",
    "nav.join": "Andero Gənatə",
    "nav.menu": "Ləgəram",
    "cta.discover": "Cidawa Andebe Kuru",
    "cta.advocates": "Kərmai-Kərmai Andebe",
    "cta.support": "Bana Andero",
    "cta.partner": "Ande-a Cida",
    "cta.join": "Kərmai-ro Gənatə",
    "cta.verify": "Kati ID Kərtə",
    "map.badge": "Kərwe Kərmai 27 Bornobe",
    "map.level.borno": "Kəri Borno",
    "map.level.northeast": "Yala-Gədi",
    "map.level.national": "Najeriya Sammaso",
    "map.legend.active": "Kərmai-Kərmai Mbeji",
    "map.legend.developing": "Təndətəyin",
    "map.legend.none": "Burotənyi",
    "map.cta": "Kərmai-Kərmai Kərwe Adəbe Kuru",
    "map.search": "Kərwe 27 ndaso ye məkə…",
    "map.lead": "Kərmai Kura",
    "map.additional": "Kərmai-Kərmai Gade",
    "map.count": "Isawu Kərmai-Kərmaibe",
    "map.status": "Hali Cidabe",
    "home.missionTitle": "Niyande",
    "home.visionTitle": "Kuru-kuru Andebe",
    "home.philosophyEyebrow": "Hanyar Cidande",
    "home.valuesTitle": "Daraja Andebe",
    "verify.label": "Lamba Kati ID WE RISE VOICESbe Gənatə",
    "verify.placeholder": "misali: WRV-BO-0015 au WRV-ED-0001",
    "verify.button": "Kati ID Kərtə",
    "verify.checking": "Kərtəyin…",
    "verify.verifiedActive": "Jire — Cida Jin",
    "verify.verifiedAlumni": "Kərmai Burobe Jire",
    "verify.withheld": "Kati Adə Dajəna / Cida Bago",
    "verify.inactive": "Cida Bago",
    "verify.notFound": "Lamba Adə Təbandənyi",
    "verify.viewProfile": "Bayan Sammaso Kuru",
    "verify.checkedLive": "Rajista hukuma WE RISE VOICESbe lan kərtəna",
    "events.all": "Sammowa Sammaso",
    "events.upcoming": "Isəyinma",
    "events.past": "Təmmotəna",
    "events.allCategories": "Jili Sammaso",
    "events.emptyTitle": "Sammowa Jamabe-a Tattaunawabe-a",
    "events.emptyDesc":
      "Sammowa nduli-a cidawa Bornobe-a na adən təfərtəyin kəngalwa tətabbatəgəna bayan.",
    "events.details": "Bayan",
    "share.label": "Shafi Adə Yakkə",
    "share.copy": "Link Gəptə",
    "share.copied": "Gəptəna!",
    "whatsapp.eyebrow": "Tasha WhatsApp Hukumabe",
    "whatsapp.cta": "WhatsApp Andero Gənatə",
    "resources.pressKitBadge": "Kakkadəwa-a Alama Hukumabe-a",
    "resources.pressKitTitle": "Alama WE RISE VOICESbe-a Bayan-a",
    "resources.pressKitDesc":
      "Alama hukuma, launuwa, kuru bayan WE RISE VOICESbe sawawa cida-a hawarwu-a ro.",
    "resources.copyBoilerplate": "Bayan Gəptə",
    "resources.boilerplateCopied": "Bayan Gəptəna!",
    "resources.libraryTitle": "Kakkadəwa, Rahotowa-a Jagorowa-a",
    "resources.librarySubtitle":
      "Kakkadəwa sahihi, rahotowa cidabe, kuru jagorowa fafutukabe təlamwa gadegaden fəltə.",
    "resources.searchPlaceholder": "Kakkadə məkə…",
    "resources.allLanguages": "Təlamwa Sammaso",
    "resources.allCategories": "Jili Sammaso",
    "resources.emptyTitle": "Na Kakkadəwabe Təshiryəna",
    "resources.emptyDesc": "Kakkadəwa Admin lan gənatəna sammaso na adən təfərtəyin.",
    "resources.noMatchTitle": "Kakkadə təbandənyi",
    "resources.noMatchDesc": "Məkə gadəro waltə.",
    "resources.download": "Fəltə",
    "lang.label": "Təlam",
    "lang.notice": "Təlam Kanuribe (KR) cidajin — English (EN) au Hausa (HA) ro faltəyin.",
  },
};

interface I18nContextValue {
  locale: Locale;
  setLocale: (l: Locale) => void;
  cycleLocale: () => void;
  t: (key: string, fallback?: string) => string;
}

const ORDER: Locale[] = ["en", "ha", "kr"];

const I18nContext = createContext<I18nContextValue>({
  locale: "en",
  setLocale: () => {},
  cycleLocale: () => {},
  t: (k, fb) => DICTIONARY.en[k] ?? fb ?? k,
});

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("en");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("wrv_locale");
      if (saved === "ha" || saved === "kr" || saved === "en") {
        setLocaleState(saved);
        document.documentElement.lang = saved;
      }
    } catch {
      /* ignore */
    }
  }, []);

  const setLocale = (next: Locale) => {
    setLocaleState(next);
    try {
      window.localStorage.setItem("wrv_locale", next);
      document.documentElement.lang = next;
    } catch {
      /* ignore */
    }
  };

  const cycleLocale = () => {
    const idx = ORDER.indexOf(locale);
    setLocale(ORDER[(idx + 1) % ORDER.length]);
  };

  const t = (key: string, fallback?: string) =>
    DICTIONARY[locale][key] ?? DICTIONARY.en[key] ?? fallback ?? key;

  return (
    <I18nContext.Provider value={{ locale, setLocale, cycleLocale, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  return useContext(I18nContext);
}
