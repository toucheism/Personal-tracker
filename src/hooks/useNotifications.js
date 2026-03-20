import { useEffect, useRef } from 'react';

// Notification times: 8:00 AM, 12:00 PM, 11:00 PM
const NOTIFICATION_SCHEDULE = [
  { hour: 8, minute: 0, label: 'morning', message: 'Good morning! Time to plan your habits for today.' },
  { hour: 12, minute: 0, label: 'midday', message: "Halfway through the day — check in on your habits!" },
  { hour: 23, minute: 0, label: 'night', message: "Last chance! Mark off today's habits before midnight." },
];

const NOTIF_LOG_KEY = 'daily-tracker-notif-log';

function getNotifLog() {
  try {
    return JSON.parse(localStorage.getItem(NOTIF_LOG_KEY) || '{}');
  } catch {
    return {};
  }
}

function saveNotifLog(log) {
  // Prune keys older than 7 days
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - 7);
  Object.keys(log).forEach((k) => {
    if (new Date(k.slice(0, 10)) < cutoff) delete log[k];
  });
  try {
    localStorage.setItem(NOTIF_LOG_KEY, JSON.stringify(log));
  } catch {}
}

export function useNotifications(habitCount) {
  const timersRef = useRef([]);

  const requestPermission = async () => {
    if (!('Notification' in window)) return 'unsupported';
    if (Notification.permission === 'granted') return 'granted';
    if (Notification.permission === 'denied') return 'denied';
    const result = await Notification.requestPermission();
    return result;
  };

  const sendNotification = (title, body) => {
    if (Notification.permission !== 'granted') return;
    new Notification(title, {
      body,
      icon: '/favicon.svg',
      badge: '/favicon.svg',
    });
  };

  const scheduleNotifications = async () => {
    // Clear existing in-tab timers
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];

    if (Notification.permission !== 'granted' || habitCount === 0) return;

    const now = new Date();
    const todayKey = now.toISOString().slice(0, 10);
    const notifLog = getNotifLog();

    const pending = [];

    NOTIFICATION_SCHEDULE.forEach(({ hour, minute, label, message }) => {
      const target = new Date(now);
      target.setHours(hour, minute, 0, 0);

      const logKey = `${todayKey}-${label}`;
      if (notifLog[logKey]) return; // Already sent today

      const ms = target.getTime() - now.getTime();
      if (ms < 0) return; // Already passed today

      pending.push({ ms, title: 'Daily Habit Tracker', body: message, logKey });
    });

    // Try to delegate to the service worker (works even when tab is in background)
    const swReg = navigator.serviceWorker?.controller
      ? await navigator.serviceWorker.ready.catch(() => null)
      : null;

    if (swReg?.active) {
      swReg.active.postMessage({
        type: 'SCHEDULE_NOTIFICATIONS',
        schedules: pending.map(({ ms, title, body }) => ({ ms, title, body })),
      });
      // Still record delivery via in-tab timers so we can mark the log
      pending.forEach(({ ms, logKey }) => {
        const id = setTimeout(() => {
          const log = getNotifLog();
          log[logKey] = true;
          saveNotifLog(log);
        }, ms);
        timersRef.current.push(id);
      });
    } else {
      // Fallback: fire notifications directly from the tab
      pending.forEach(({ ms, title, body, logKey }) => {
        const id = setTimeout(() => {
          sendNotification(title, body);
          const log = getNotifLog();
          log[logKey] = true;
          saveNotifLog(log);
        }, ms);
        timersRef.current.push(id);
      });
    }
  };

  useEffect(() => {
    scheduleNotifications();
    return () => timersRef.current.forEach(clearTimeout);
  }, [habitCount]);

  // Reschedule at midnight for the next day
  useEffect(() => {
    const now = new Date();
    const midnight = new Date(now);
    midnight.setHours(24, 0, 1, 0);
    const msToMidnight = midnight.getTime() - now.getTime();

    const midnightTimer = setTimeout(() => {
      scheduleNotifications();
    }, msToMidnight);

    return () => clearTimeout(midnightTimer);
  }, [habitCount]);

  return { requestPermission, sendNotification };
}
