import { useState, useEffect } from 'react';

export default function NotificationBanner({ requestPermission }) {
  const [permission, setPermission] = useState(
    'Notification' in window ? Notification.permission : 'unsupported'
  );
  const [dismissed, setDismissed] = useState(
    () => localStorage.getItem('notif-banner-dismissed') === 'true'
  );

  useEffect(() => {
    if ('Notification' in window) {
      setPermission(Notification.permission);
    }
  }, []);

  if (permission === 'granted' || permission === 'unsupported' || dismissed) return null;

  const handleEnable = async () => {
    const result = await requestPermission();
    setPermission(result);
  };

  const handleDismiss = () => {
    localStorage.setItem('notif-banner-dismissed', 'true');
    setDismissed(true);
  };

  return (
    <div className="notif-banner">
      <span className="notif-banner-icon">🔔</span>
      <span className="notif-banner-text">
        Enable notifications to get daily reminders at 8 AM, noon, and 11 PM.
      </span>
      <button className="btn btn-enable-notif" onClick={handleEnable}>
        Enable
      </button>
      <button className="notif-dismiss" onClick={handleDismiss} aria-label="Dismiss">
        ×
      </button>
    </div>
  );
}
