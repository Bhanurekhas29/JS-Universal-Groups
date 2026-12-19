import { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import { api } from '../services/api.js';
import { brand as defaults, mediaUrl } from '../config/brand.js';

// Brand shown in the admin (name, slogan, logos). Saved values come from Brand & Credit (database);
// brand.js is the fallback until they load or if none are saved. Cached so the page does not flash.
const CACHE_KEY = 'jsg_brand_cache';
const BrandContext = createContext(null);

function readCache() {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY)) || null;
  } catch {
    return null;
  }
}

export function BrandProvider({ children }) {
  const [saved, setSaved] = useState(readCache);

  const refresh = useCallback(async () => {
    try {
      const d = await api.publicBrand();
      setSaved(d.brand);
      localStorage.setItem(CACHE_KEY, JSON.stringify(d.brand));
    } catch {
      /* keep what we have */
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const value = useMemo(() => {
    const adminLogo = saved?.admin_logo || saved?.header_logo;
    return {
      name: saved?.website_name || defaults.name,
      tagline: saved ? saved.slogan || '' : defaults.tagline,
      logo: adminLogo ? mediaUrl(adminLogo) : defaults.logos.website,
      headerLogo: saved?.header_logo ? mediaUrl(saved.header_logo) : saved?.admin_logo ? mediaUrl(saved.admin_logo) : defaults.logos.website,
      footerLogo: saved?.footer_logo ? mediaUrl(saved.footer_logo) : saved?.header_logo ? mediaUrl(saved.header_logo) : defaults.logos.website,
      credit: saved?.credit?.enabled && saved.credit.company ? { company: saved.credit.company, link: saved.credit.link } : null,
      favicon: saved?.favicon ? mediaUrl(saved.favicon) : null,
      refresh,
    };
  }, [saved, refresh]);

  // Favicon from Brand & Credit (when one is uploaded)
  useEffect(() => {
    if (!value.favicon) return undefined;
    let link = document.querySelector("link[rel~='icon']");
    const created = !link;
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      document.head.appendChild(link);
    }
    const previous = link.getAttribute('href');
    link.setAttribute('href', value.favicon);
    return () => {
      if (created) link.remove();
      else if (previous) link.setAttribute('href', previous);
    };
  }, [value.favicon]);

  return <BrandContext.Provider value={value}>{children}</BrandContext.Provider>;
}

export const useBrand = () => useContext(BrandContext);
