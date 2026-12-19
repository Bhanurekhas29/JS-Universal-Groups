import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../services/api.js';

// Header content (strip, WhatsApp desks, menu links) comes from Admin > Pages > Header.
// The last copy is cached on the device so the header paints instantly and still works if the server is slow.
const CACHE_KEY = 'jsg_header_cache';
const Ctx = createContext({ data: null, failed: false });

function readCache() {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY)) || null;
  } catch {
    return null;
  }
}

export function HeaderProvider({ children }) {
  const [data, setData] = useState(readCache);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    api.publicHeader()
      .then((d) => {
        if (!active) return;
        const { success, ...rest } = d; // eslint-disable-line no-unused-vars
        setData(rest);
        setFailed(false);
        localStorage.setItem(CACHE_KEY, JSON.stringify(rest));
      })
      .catch(() => active && setFailed(true));
    return () => { active = false; };
  }, []);

  return <Ctx.Provider value={{ data, failed }}>{children}</Ctx.Provider>;
}

export const useHeaderData = () => useContext(Ctx);
