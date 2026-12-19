import { useEffect, useState } from 'react';
import { api } from '../services/api.js';

// "Available Job Opportunities" content comes from Admin > Pages > Overseas Jobs > Job Opportunities. Cached on the device.
const CACHE_KEY = 'jsg_job_opps_cache';

function readCache() {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY)) || null;
  } catch {
    return null;
  }
}

export function useJobOppsData() {
  const [data, setData] = useState(readCache);
  useEffect(() => {
    let active = true;
    api.publicJobOpps()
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
