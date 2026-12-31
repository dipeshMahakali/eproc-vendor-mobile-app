import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PHONE_10_REGEX = /^\d{10}$/;
export const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
export const GSTIN_REGEX =
  /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
export const ACCOUNT_NO_REGEX = /^\d{9,18}$/;
export const IFSC_REGEX = /^[A-Z]{4}0[A-Z0-9]{6}$/;
export const DATE_YMD_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export function normalizeString(value: unknown): string {
  if (value === null || value === undefined) return '';
  return String(value);
}

export function isValidEmail(value: string): boolean {
  return EMAIL_REGEX.test(value.trim());
}

export function isValidPhone10(value: string): boolean {
  return PHONE_10_REGEX.test(value.trim());
}

export function isValidPan(value: string): boolean {
  return PAN_REGEX.test(value.trim().toUpperCase());
}

export function isValidGstin(value: string): boolean {
  return GSTIN_REGEX.test(value.trim().toUpperCase());
}

export function isValidIfsc(value: string): boolean {
  return IFSC_REGEX.test(value.trim().toUpperCase());
}

export function isValidAccountNumber(value: string): boolean {
  return ACCOUNT_NO_REGEX.test(value.trim());
}

export function isValidYmdDate(value: string): boolean {
  return DATE_YMD_REGEX.test(value.trim());
}

export function getTodayYmd(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatDisplayDate(date: Date | null): string {
  if (!date || Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatFileSize(bytes?: number): string {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export interface LiveTimeLeftResult {
  text: string;
  isExpired: boolean;
  isUrgent: boolean;
  totalSeconds: number;
}

export type CountdownTarget =
  | string
  | null
  | undefined
  | readonly (string | null | undefined)[];

function resolveEffectiveDeadlineMs(target: CountdownTarget): number | null {
  const list = Array.isArray(target) ? target : [target];
  let latestMs: number | null = null;

  for (const item of list) {
    if (!item) continue;
    const parsed = Date.parse(item);
    if (!Number.isNaN(parsed)) {
      if (latestMs === null || parsed > latestMs) {
        latestMs = parsed;
      }
    }
  }
  return latestMs;
}

/**
 * Pure helper to compute remaining time until a deadline (or latest of multiple deadlines).
 */
export function getLiveTimeLeft(
  target: CountdownTarget,
  nowMs: number = Date.now(),
  options: { showSeconds?: boolean } = {}
): LiveTimeLeftResult | null {
  const effectiveMs = resolveEffectiveDeadlineMs(target);
  if (effectiveMs === null) return null;

  const diffMs = effectiveMs - nowMs;
  if (diffMs <= 0) {
    return {
      text: 'Deadline passed',
      isExpired: true,
      isUrgent: true,
      totalSeconds: 0,
    };
  }

  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const isUrgent = totalSeconds < 24 * 3600;

  if (days > 0) {
    return {
      text: `${days}d ${hours}h ${minutes}m left`,
      isExpired: false,
      isUrgent,
      totalSeconds,
    };
  }

  if (options.showSeconds) {
    if (hours > 0) {
      return {
        text: `${hours}h ${minutes}m ${seconds}s left`,
        isExpired: false,
        isUrgent,
        totalSeconds,
      };
    }
    return {
      text: `${minutes}m ${seconds}s left`,
      isExpired: false,
      isUrgent,
      totalSeconds,
    };
  }

  if (hours > 0) {
    return {
      text: `${hours}h ${minutes}m left`,
      isExpired: false,
      isUrgent,
      totalSeconds,
    };
  }

  return {
    text: `${Math.max(1, minutes)}m left`,
    isExpired: false,
    isUrgent,
    totalSeconds,
  };
}

// --- Shared lightweight clock (1 timer per active granularity, paused in background) ---
type ClockGranularity = 'second' | 'minute';
type ClockListener = (nowMs: number) => void;

const secondListeners = new Set<ClockListener>();
const minuteListeners = new Set<ClockListener>();
let secondTimer: ReturnType<typeof setInterval> | null = null;
let minuteTimer: ReturnType<typeof setInterval> | null = null;
let appStateSub: { remove: () => void } | null = null;
let currentAppState: string = AppState.currentState ?? 'active';

function notifyAll() {
  const now = Date.now();
  secondListeners.forEach((cb) => cb(now));
  minuteListeners.forEach((cb) => cb(now));
}

function syncTimers() {
  const isActive = currentAppState === 'active';

  if (isActive && secondListeners.size > 0 && !secondTimer) {
    secondTimer = setInterval(() => {
      const now = Date.now();
      secondListeners.forEach((cb) => cb(now));
    }, 1000);
  } else if ((!isActive || secondListeners.size === 0) && secondTimer) {
    clearInterval(secondTimer);
    secondTimer = null;
  }

  if (isActive && minuteListeners.size > 0 && !minuteTimer) {
    minuteTimer = setInterval(() => {
      const now = Date.now();
      minuteListeners.forEach((cb) => cb(now));
    }, 30_000);
  } else if ((!isActive || minuteListeners.size === 0) && minuteTimer) {
    clearInterval(minuteTimer);
    minuteTimer = null;
  }
}

function ensureAppStateListener() {
  if (appStateSub) return;
  appStateSub = AppState.addEventListener('change', (nextState) => {
    currentAppState = nextState;
    syncTimers();
    if (nextState === 'active') {
      notifyAll();
    }
  });
}

function subscribeClock(
  granularity: ClockGranularity,
  listener: ClockListener
): () => void {
  ensureAppStateListener();
  const bucket = granularity === 'second' ? secondListeners : minuteListeners;
  bucket.add(listener);
  syncTimers();

  return () => {
    bucket.delete(listener);
    syncTimers();
  };
}

/**
 * Subscribe to a shared, background-aware clock without creating per-component intervals.
 */
export function useLiveTimeLeft(
  target: CountdownTarget,
  options: { granularity?: ClockGranularity; enabled?: boolean } = {}
): LiveTimeLeftResult | null {
  const granularity = options.granularity ?? 'minute';
  const enabled = options.enabled ?? true;
  const [nowMs, setNowMs] = useState(() => Date.now());

  const effectiveMs = resolveEffectiveDeadlineMs(target);

  useEffect(() => {
    if (!enabled || effectiveMs === null) return;
    setNowMs(Date.now());
    return subscribeClock(granularity, setNowMs);
  }, [enabled, effectiveMs, granularity]);

  if (!enabled || effectiveMs === null) return null;

  return getLiveTimeLeft(target, nowMs, {
    showSeconds: granularity === 'second',
  });
}
