import { useEffect, useState } from 'react';
import { api } from '../services/api.js';

// Divisions section content comes from Admin > Pages > Home > Divisions. Cached on the device so it paints at once.
const CACHE_KEY = 'jsg_divisions_cache';

function readCache() {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY)) || null;
  } catch {
    return null;
  }
}

export function useDivisionsData() {
  const [data, setData] = useState(readCache);
  useEffect(() => {
    let active = true;
    api.publicDivisions()
      .then((d) => {
        if (!active) return;
        const { success, ...rest } = d; // eslint-disable-line no-unused-vars
        setData(rest);
        localStorage.setItem(CACHE_KEY, JSON.stringify(rest));
      })
      .catch(() => {});
    return () => { active = false; };
  }, []);
  return data;
}
