import { useEffect, useState } from 'react';
import { api } from '../services/api.js';

// FAQ section of a page comes from Admin > Pages > FAQs. Cached on the device per page.
const key = (page) => `jsg_faq_cache_${page}`;

function readCache(page) {
  try {
    return JSON.parse(localStorage.getItem(key(page))) || null;
  } catch {
    return null;
  }
}

export function useFaqData(page) {
  const [data, setData] = useState(() => readCache(page));
  useEffect(() => {
    let active = true;
    api.publicFaqs(page)
      .then((d) => {
        if (!active) return;
        const { success, ...rest } = d; // eslint-disable-line no-unused-vars
        setData(rest);
        localStorage.setItem(key(page), JSON.stringify(rest));
      })
      .catch(() => {});
    return () => { active = false; };
  }, [page]);
  return data;
}
