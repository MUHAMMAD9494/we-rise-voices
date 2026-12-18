"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export type Locale = "en" | "ha";

const DICTIONARY: Record<Locale, Record<string, string>> = {
  en: {
    "nav.home": "Home",
    "nav.about": "About Us",
    "nav.presence": "Geographic Presence",
    "nav.advocates": "Advocates",
    "nav.programmes": "Programmes",
    "nav.media": "Media & Stories",
    "nav.partners": "Partners",
    "nav.support": "Support Our Work",
    "nav.contact": "Contact",
    "nav.menu": "Menu",
    "cta.discover": "Discover Our Work",
    "cta.advocates": "Meet Our Advocates",
    "cta.support": "Support Our Work",
    "cta.partner": "Partner With Us",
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
    "lang.notice": "Hausa interface preview active — full bilingual content management coming soon.",
  },
  ha: {
    "nav.home": "Gida",
    "nav.about": "Game Da Mu",
    "nav.presence": "Yankunan Aiki",
    "nav.advocates": "Masu Fafutuka",
    "nav.programmes": "Shirye-Shirye",
    "nav.media": "Bidiyo da Labarai",
    "nav.partners": "Abokan Hulɗa",
    "nav.support": "Taimaki Aikinmu",
    "nav.contact": "Tuntuɓe Mu",
    "nav.menu": "Shafuka",
    "cta.discover": "Duba Ayyukanmu",
    "cta.advocates": "Sani Masu Fafutuka",
    "cta.support": "Taimaki Aikinmu",
    "cta.partner": "Yi Hulɗa Da Mu",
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
    "lang.notice": "Ana nuna taken shafuka cikin Hausa — ana shirin cikakken fassarar abun ciki.",
  },
};

interface I18nContextValue {
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: (key: string, fallback?: string) => string;
}

const I18nContext = createContext<I18nContextValue>({
  locale: "en",
  setLocale: () => {},
  t: (k, fb) => DICTIONARY.en[k] ?? fb ?? k,
});

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("en");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("wrv_locale");
      if (saved === "ha" || saved === "en") setLocaleState(saved);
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

  const t = (key: string, fallback?: string) =>
    DICTIONARY[locale][key] ?? DICTIONARY.en[key] ?? fallback ?? key;

  return <I18nContext.Provider value={{ locale, setLocale, t }}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  return useContext(I18nContext);
}
