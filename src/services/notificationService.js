// ─── RATE-CHANGE NOTIFICATIONS (ported from iOS NotificationService.swift) ──
// iOS shows a local push whenever the USD→INR rate moves 0.5%+ since the
// last check, throttled to once per 4 hours. This is the browser equivalent,
// using the Notification API instead of UNUserNotificationCenter.
import { getPreferences } from './api';

const RATE_URL = 'https://api.frankfurter.dev/v1/latest?from=USD&to=INR';
const CHECK_INTERVAL_MS = 30 * 60 * 1000;   // 30 min — matches backend's @Scheduled check
const NOTIFY_COOLDOWN_MS = 4 * 60 * 60 * 1000; // 4 hours
const CHANGE_THRESHOLD_PCT = 0.5;

const LAST_RATE_KEY = 'dravina_lastINRRate';
const LAST_NOTIF_KEY = 'dravina_lastRateNotifDate';

export function requestNotificationPermission() {
  if (!('Notification' in window)) return;
  if (Notification.permission === 'default') {
    Notification.requestPermission();
  }
}

async function fetchCurrentRate() {
  try {
    const res = await fetch(RATE_URL, { signal: AbortSignal.timeout(5000) });
    const data = await res.json();
    return data?.rates?.INR || 0;
  } catch {
    return 0;
  }
}

async function isPushEnabled() {
  try {
    const { data } = await getPreferences();
    return data.pushEnabled !== false;
  } catch {
    return true; // fail open — same default as iOS
  }
}

function showNotification(title, body) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  try {
    // eslint-disable-next-line no-new
    new Notification(title, { body, icon: '/logo192.png' });
  } catch {}
}

export async function checkRateAndNotify() {
  if (!(await isPushEnabled())) return;

  const currentRate = await fetchCurrentRate();
  if (!currentRate) return;

  const lastRate = parseFloat(localStorage.getItem(LAST_RATE_KEY) || '0');
  const lastNotifDate = parseInt(localStorage.getItem(LAST_NOTIF_KEY) || '0', 10);

  localStorage.setItem(LAST_RATE_KEY, String(currentRate));

  if (!lastRate) return; // first run — nothing to compare against yet
  if (Date.now() - lastNotifDate < NOTIFY_COOLDOWN_MS) return;

  const changePercent = ((currentRate - lastRate) / lastRate) * 100;
  if (Math.abs(changePercent) < CHANGE_THRESHOLD_PCT) return;

  const up = changePercent > 0;
  const title = up ? '📈 INR rate is up!' : '📉 INR rate dropping';
  const body = up
    ? `1 USD = ${currentRate.toFixed(2)} INR (↑${changePercent.toFixed(1)}%). Great time to send money!`
    : `1 USD = ${currentRate.toFixed(2)} INR (↓${Math.abs(changePercent).toFixed(1)}%). Send now before it drops more!`;

  showNotification(title, body);
  localStorage.setItem(LAST_NOTIF_KEY, String(Date.now()));
}

let intervalId = null;
let visibilityListenerAttached = false;

export function startRateMonitoring() {
  requestNotificationPermission();
  checkRateAndNotify(); // run once immediately — mirrors iOS's "on app became active"

  if (intervalId) clearInterval(intervalId);
  intervalId = setInterval(checkRateAndNotify, CHECK_INTERVAL_MS);

  if (!visibilityListenerAttached) {
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') checkRateAndNotify();
    });
    visibilityListenerAttached = true;
  }
}
