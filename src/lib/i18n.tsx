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
    "nav.programmes": "Programmes",
    "nav.events": "Events",
    "nav.media": "Media & Stories",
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
    "map.legend.active": "Active Advocates",
    "map.legend.developing": "Developing Coverage",
    "map.legend.none": "Not Yet Covered",
    "map.cta": "Meet Advocates in This LGA",
    "map.search": "Search any of the 27 LGAs…",
    "map.lead": "Lead Advocate",
    "map.additional": "Additional Advocates",
    "map.count": "Registered Advocates",
    "map.status": "Coverage Status",
    "lang.label": "Language",
    "lang.notice": "",
  },
  ha: {
    "nav.home": "Gida",
    "nav.about": "Game Da Mu",
    "nav.presence": "Yankunan Aiki",
    "nav.advocates": "Masu Fafutuka",
    "nav.programmes": "Shirye-Shirye",
    "nav.events": "Taro da Ayyuka",
    "nav.media": "Bidiyo da Labarai",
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
    "map.legend.active": "Masu Fafutuka Aiki",
    "map.legend.developing": "Ana Ginawa",
    "map.legend.none": "Ba A Fara Ba Tukuna",
    "map.cta": "Duba Masu Fafutuka a Wannan Ƙaramar Hukuma",
    "map.search": "Nemo ƙaramar hukuma (27)…",
    "map.lead": "Jagoran Masu Fafutuka",
    "map.additional": "Sauran Masu Fafutuka",
    "map.count": "Adadin Masu Fafutuka",
    "map.status": "Matsayin Aiki",
    "lang.label": "Harshe",
    "lang.notice": "Harshen Hausa yana aiki — za ka iya canzawa zuwa English (EN) ko Kanuri (KR) a kowane lokaci.",
  },
  kr: {
    "nav.home": "Fato",
    "nav.about": "Kəla Andebe",
    "nav.presence": "Kərwe Cida",
    "nav.advocates": "Kərmai-Kərmai",
    "nav.programmes": "Cidawa",
    "nav.events": "Sammowa",
    "nav.media": "Hawarrabe",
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
    "map.legend.active": "Kərmai-Kərmai Mbeji",
    "map.legend.developing": "Təndətəyin",
    "map.legend.none": "Burotənyi",
    "map.cta": "Kərmai-Kərmai Kərwe Adəbe Kuru",
    "map.search": "Kərwe 27 ndaso ye məkə…",
    "map.lead": "Kərmai Kura",
    "map.additional": "Kərmai-Kərmai Gade",
    "map.count": "Isawu Kərmai-Kərmaibe",
    "map.status": "Hali Cidabe",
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
