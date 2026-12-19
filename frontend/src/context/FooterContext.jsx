import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../services/api.js';

// Footer content comes from Admin > Pages > Footer. Cached on the device like the header.
const CACHE_KEY = 'jsg_footer_cache';
const Ctx = createContext({ data: null });

function readCache() {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY)) || null;
  } catch {
    return null;
  }
}

export function FooterProvider({ children }) {
  const [data, setData] = useState(readCache);
  useEffect(() => {
    let active = true;
    api.publicFooter()
      .then((d) => {
        if (!active) return;
        const { success, ...rest } = d; // eslint-disable-line no-unused-vars
        setData(rest);
        localStorage.setItem(CACHE_KEY, JSON.stringify(rest));
      })
      .catch(() => {});
    return () => { active = false; };
  }, []);
  return <Ctx.Provider value={{ data }}>{children}</Ctx.Provider>;
}

export const useFooterData = () => useContext(Ctx);
