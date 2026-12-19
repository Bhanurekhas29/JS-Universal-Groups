import { useEffect, useState } from 'react';
import { api } from '../services/api.js';

// "How We Support You" content comes from Admin > Pages > Overseas Jobs > Support Process. Cached on the device.
const CACHE_KEY = 'jsg_support_steps_cache';

function readCache() {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY)) || null;
  } catch {
    return null;
  }
}

export function useSupportStepsData() {
  const [data, setData] = useState(readCache);
  useEffect(() => {
    let active = true;
    api.publicSupportSteps()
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
