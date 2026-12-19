import { useEffect, useState } from 'react';
import { api } from '../services/api.js';

// Real Estate consultation form content comes from Admin > Pages > Real Estate > Consultation Form. Cached on the device.
const CACHE_KEY = 'jsg_realestate_form_cache';

function readCache() {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY)) || null;
  } catch {
    return null;
  }
}

export function useRealEstateFormData() {
  const [data, setData] = useState(readCache);
  useEffect(() => {
    let active = true;
    api.publicRealEstateForm()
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
