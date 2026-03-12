import { useEffect, useRef } from 'react';

// Notification times: 8:00 AM, 12:00 PM, 11:00 PM
const NOTIFICATION_SCHEDULE = [
  { hour: 8, minute: 0, label: 'morning', message: 'Good morning! Time to plan your habits for today.' },
  { hour: 12, minute: 0, label: 'midday', message: "Halfway through the day — check in on your habits!" },
  { hour: 23, minute: 0, label: 'night', message: "Last chance! Mark off today's habits before midnight." },
];

const NOTIF_LOG_KEY = 'daily-tracker-notif-log';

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

  const scheduleNotifications = () => {
    // Clear existing timers
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];

    if (Notification.permission !== 'granted' || habitCount === 0) return;

    const now = new Date();
    const todayKey = now.toISOString().slice(0, 10);

    let notifLog = {};
    try {
      notifLog = JSON.parse(localStorage.getItem(NOTIF_LOG_KEY) || '{}');
    } catch {
      notifLog = {};
    }

    NOTIFICATION_SCHEDULE.forEach(({ hour, minute, label, message }) => {
      const target = new Date(now);
      target.setHours(hour, minute, 0, 0);

      const logKey = `${todayKey}-${label}`;
      if (notifLog[logKey]) return; // Already sent today

      const ms = target.getTime() - now.getTime();
      if (ms < 0) return; // Already passed today

      const timer = setTimeout(() => {
        sendNotification('Daily Habit Tracker', message);
        // Record that we sent it
        try {
          const current = JSON.parse(localStorage.getItem(NOTIF_LOG_KEY) || '{}');
          current[logKey] = true;
          // Prune old keys (keep last 7 days)
          const cutoff = new Date();
          cutoff.setDate(cutoff.getDate() - 7);
          Object.keys(current).forEach((k) => {
            const keyDate = k.slice(0, 10);
            if (new Date(keyDate) < cutoff) delete current[k];
          });
          localStorage.setItem(NOTIF_LOG_KEY, JSON.stringify(current));
        } catch {}
      }, ms);

      timersRef.current.push(timer);
    });
  };

  useEffect(() => {
    scheduleNotifications();
    return () => timersRef.current.forEach(clearTimeout);
  }, [habitCount]);

  // Reschedule at midnight for next day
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
