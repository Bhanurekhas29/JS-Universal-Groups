import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { api } from '../../services/api.js';

// Sets the browser tab title and the page description for search engines on every page change.
// The text is edited in Admin > Access Control > SEO Settings. A page without SEO text keeps the default title.
const CACHE_KEY = 'jsg_seo_cache';
const PAGE_KEYS = { '/': 'home', '/overseas-jobs': 'overseas_jobs', '/real-estate': 'real_estate', '/about': 'about', '/contact': 'contact' };
const DEFAULT_TITLE = 'JS Universal Groups';

const readCache = () => { try { return JSON.parse(localStorage.getItem(CACHE_KEY)) || {}; } catch { return {}; } };

function setDescription(text) {
  let tag = document.head.querySelector('meta[name="description"]');
  if (!text) { tag?.remove(); return; }
  if (!tag) { tag = document.createElement('meta'); tag.setAttribute('name', 'description'); document.head.appendChild(tag); }
  tag.setAttribute('content', text);
}

export default function SeoManager() {
  const { pathname } = useLocation();
  const [pages, setPages] = useState(readCache);

  useEffect(() => {
    let on = true;
    api.publicSeo().then((d) => { if (on) { setPages(d.pages); localStorage.setItem(CACHE_KEY, JSON.stringify(d.pages)); } }).catch(() => {});
    return () => { on = false; };
  }, []);

  useEffect(() => {
    const seo = pages[PAGE_KEYS[pathname.replace(/\/+$/, '') || '/']];
    document.title = seo?.title || DEFAULT_TITLE;
    setDescription(seo?.description || '');
  }, [pathname, pages]);

  return null;
}
