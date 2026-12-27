import { useEffect, useState } from 'react';
import { Bell, BellRing } from 'lucide-react';
import { api } from '@/api';

export function NotifyButton() {
  const [on, setOn] = useState(false);

  // after a refresh, check whether this browser is already subscribed
  useEffect(() => {
    navigator.serviceWorker?.getRegistration()
      .then((worker) => worker?.pushManager.getSubscription())
      .then((subscription) => setOn(Boolean(subscription)));
  }, []);

  const enable = async () => {
    try {
        if (on) {
            const registration = await navigator.serviceWorker.getRegistration();
            const current = await registration?.pushManager.getSubscription();
            await current?.unsubscribe();
            return setOn(false);
        }
      if (!('PushManager' in window)) return alert('Notifications are not supported here');
      if (await Notification.requestPermission() !== 'granted') return alert('Notifications are blocked in your browser settings');
      await navigator.serviceWorker.register('/sw.js');
      const worker = await navigator.serviceWorker.ready;
      const subscription = await worker.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: import.meta.env.VITE_VAPID_PUBLIC_KEY });
      await api('/api/push/subscribe', subscription.toJSON());
      setOn(true);
    } 
    catch (error) {
      alert((error as Error).message);
    }
  };

  const label = on ? 'Turn off wicket alerts' : 'Notify me on wickets';
  return (
    <button type="button" className="icon-button" aria-label={label} title={label} onClick={enable}>
      {on ? <BellRing size={17} /> : <Bell size={17} />}
    </button>
  );
}