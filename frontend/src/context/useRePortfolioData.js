import { useEffect, useState } from 'react';
import { api } from '../services/api.js';

// Real Estate portfolio content comes from Admin > Pages > Real Estate > Portfolio. Cached on the device.
const CACHE_KEY = 'jsg_realestate_portfolio_cache';

function readCache() {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY)) || null;
  } catch {
    return null;
  }
}

export function useRePortfolioData() {
  const [data, setData] = useState(readCache);
  useEffect(() => {
    let active = true;
    api.publicRePortfolio()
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
