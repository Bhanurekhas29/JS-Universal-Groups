import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { api } from '../services/api.js';
import { useAuth } from './AuthContext.jsx';
import { canViewKey } from './permissions.js';

const POLL_MS = 30000;
const SOUND_KEY = 'jsg_notif_sound';
const Ctx = createContext(null);

// Short beep generated in the browser (no sound file needed)
function beep() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.35);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.4);
    setTimeout(() => ctx.close(), 600);
  } catch {
    /* sound is optional */
  }
}

// One place that polls new enquiries; the bell and the sidebar badge both read from it.
export function NotificationsProvider({ children }) {
  const { admin } = useAuth();
  const enabled = canViewKey(admin, 'enquiries');
  const prevCount = useRef(null);
  const soundRef = useRef(true);
  const [count, setCount] = useState(0);
  const [items, setItems] = useState([]);
  const [sound, setSound] = useState(() => localStorage.getItem(SOUND_KEY) !== 'off');
  soundRef.current = sound;

  const reload = useCallback(async () => {
    if (!enabled) return;
    try {
      const d = await api.notifications();
      setItems(d.items);
      setCount(d.count);
      // Play a sound when new enquiries arrive (not on the first load)
      if (prevCount.current !== null && d.count > prevCount.current && soundRef.current) beep();
      prevCount.current = d.count;
    } catch {
      /* keep the previous state if a poll fails */
    }
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return undefined;
    reload();
    const id = setInterval(reload, POLL_MS);
    return () => clearInterval(id);
  }, [enabled, reload]);

  const toggleSound = () => {
    const next = !sound;
    setSound(next);
    localStorage.setItem(SOUND_KEY, next ? 'on' : 'off');
  };

  const markOne = async (id) => {
    setItems((list) => list.filter((i) => i.id !== id));
    setCount((c) => Math.max(0, c - 1));
    prevCount.current = Math.max(0, (prevCount.current ?? 1) - 1);
    try {
      await api.markRead({ id });
    } catch {
      reload();
    }
  };

  const markAll = async () => {
    setItems([]);
    setCount(0);
    prevCount.current = 0;
    try {
      await api.markRead({ all: true });
    } catch {
      reload();
    }
  };

  return (
    <Ctx.Provider value={{ enabled, count, items, sound, toggleSound, reload, markOne, markAll }}>{children}</Ctx.Provider>
  );
}

export const useNotifications = () => useContext(Ctx);
