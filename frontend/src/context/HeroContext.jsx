import { useEffect, useState } from 'react';
import { api } from '../services/api.js';

// Hero content comes from Admin > Pages > Home > Hero. The last copy is cached on the device so the hero paints at once.
const CACHE_KEY = 'jsg_hero_cache';

function readCache() {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY)) || null;
  } catch {
    return null;
  }
}

export function useHeroData() {
  const [data, setData] = useState(readCache);
  useEffect(() => {
    let active = true;
    api.publicHero()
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
