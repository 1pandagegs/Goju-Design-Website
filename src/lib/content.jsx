import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { caseStudies as baseCaseStudies } from "../data/work";
import { services as baseServices } from "../data/services";
import { faqGroups as baseFaq } from "../data/faq";
import { team as baseTeam } from "../data/team";
import { testimonials as baseTestimonials } from "../data/testimonials";
import { applySettings } from "../data/site";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "./supabaseConfig";
import { fetchCmsContent } from "./cms";

// Site content. The files in src/data are the built-in copy; when the CMS (Supabase) answers,
// its published content replaces them. If the CMS is unreachable the site keeps the built-in copy.
const base = { caseStudies: baseCaseStudies, services: baseServices, faqGroups: baseFaq, team: baseTeam, testimonials: baseTestimonials };

const ContentContext = createContext(null);

// Keep the last good answer so repeat visits show CMS content straight away.
const CACHE_KEY = "goju-cms-content";
const readCache = () => {
  try {
    return JSON.parse(sessionStorage.getItem(CACHE_KEY) || "null");
  } catch {
    return null;
  }
};

export function ContentProvider({ children }) {
  const [cms, setCms] = useState(() => {
    const c = readCache();
    if (c?.settings) applySettings(c.settings);
    return c || {};
  });

  useEffect(() => {
    if (!SUPABASE_URL || !SUPABASE_ANON_KEY) return;
    let live = true;
    fetchCmsContent()
      .then((c) => {
        if (!live) return;
        applySettings(c.settings);
        setCms(c);
        try {
          sessionStorage.setItem(CACHE_KEY, JSON.stringify(c));
        } catch {
          // storage blocked: the site still works without the cache
        }
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);

  const value = useMemo(() => {
    const v = { ...base, ...cms };
    v.getCaseStudy = (slug) => v.caseStudies.find((c) => c.slug === slug);
    v.getService = (slug) => v.services.find((s) => s.slug === slug);
    return v;
  }, [cms]);

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const useContent = () => useContext(ContentContext);
