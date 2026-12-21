import { useEffect, useState } from 'react';
import { api } from '../services/api.js';

// "Who Can Apply" and "Work Permit Support" content (Admin > Pages > Overseas Jobs). Cached on the device.
function useCached(cacheKey, fetcher) {
  const [data, setData] = useState(() => { try { return JSON.parse(localStorage.getItem(cacheKey)) || null; } catch { return null; } });
  useEffect(() => {
    let active = true;
    fetcher().then((d) => {
      if (!active) return;
      const { success, ...rest } = d; // eslint-disable-line no-unused-vars
      setData(rest);
      localStorage.setItem(cacheKey, JSON.stringify(rest));
    }).catch(() => {});
    return () => { active = false; };
  }, [cacheKey, fetcher]);
  return data;
}
const getEligibility = () => api.publicEligibility();
const getPermit = () => api.publicPermit();
export const useEligibilityData = () => useCached('jsg_eligibility_cache', getEligibility);
export const usePermitData = () => useCached('jsg_permit_cache', getPermit);
