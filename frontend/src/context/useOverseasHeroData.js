import { useEffect, useState } from 'react';
import { api } from '../services/api.js';

// Overseas Jobs hero content comes from Admin > Pages > Overseas Jobs > Hero. Cached on the device.
const CACHE_KEY = 'jsg_overseas_hero_cache';

function readCache() {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY)) || null;
  } catch {
    return null;
  }
}

export function useOverseasHeroData() {
  const [data, setData] = useState(readCache);
  useEffect(() => {
    let active = true;
    api.publicOverseasHero()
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
