import { useEffect, useState } from 'react';
import { api } from '../services/api.js';

// About desk cards come from Admin > Pages > About > Desks. Cached on the device.
const CACHE_KEY = 'jsg_about_desks_cache';

function readCache() {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY)) || null;
  } catch {
    return null;
  }
}

export function useAboutDesksData() {
  const [data, setData] = useState(readCache);
  useEffect(() => {
    let active = true;
    api.publicAboutDesks()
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
