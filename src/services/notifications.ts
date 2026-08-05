/**
 * Local reminder notifications.
 *
 * Browsers do not offer true OS-level scheduled notifications from a web page
 * (that requires a push server). Instead, while the app/tab is open (or once
 * installed as a PWA and kept running in the background by the OS on
 * platforms that support it), we check every minute whether a configured
 * reminder time has just been reached, and if today's routine has not been
 * completed yet, we fire a local Notification. This is scheduler-independent
 * and works fully offline.
 */

export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (typeof Notification === 'undefined') return 'denied';
  if (Notification.permission === 'granted' || Notification.permission === 'denied') {
    return Notification.permission;
  }
  return Notification.requestPermission();
}

export function canNotify(): boolean {
  return typeof Notification !== 'undefined' && Notification.permission === 'granted';
}

export function showReminderNotification(title: string, body: string) {
  if (!canNotify()) return;
  try {
    new Notification(title, {
      body,
      icon: '/icons/icon-192.png',
      badge: '/icons/icon-192.png',
      tag: 'rehab-reminder' // replaces any previous reminder instead of stacking
    });
  } catch {
    // Notification constructor can throw on some mobile browsers (e.g. iOS Safari
    // requires using a ServiceWorkerRegistration); fail silently since this is non-critical.
  }
}

/** "HH:MM" -> minutes since midnight, for easy comparison. */
export function timeStringToMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

export function currentMinutesOfDay(): number {
  const now = new Date();
  return now.getHours() * 60 + now.getMinutes();
}
