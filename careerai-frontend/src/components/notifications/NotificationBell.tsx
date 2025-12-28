import React, { useState } from 'react';
import { useNotifications } from '@/hooks/useNotifications';

export default function NotificationBell() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unread, setUnread] = useState(0);
  const [open, setOpen] = useState(false);

  useNotifications((data) => {
    setNotifications((prev) => [data, ...prev]);
    setUnread((u) => u + 1);
  });

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      setOpen((o) => !o);
    }
  };

  return (
    <div className="relative">
      <button
        aria-label="Notifications"
        title="Notifications"
        tabIndex={0}
        className="focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-full px-2 py-1"
        onClick={() => setOpen((o) => !o)}
        onKeyDown={handleKeyDown}
      >
        🔔 {unread > 0 && <span>({unread})</span>}
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-64 bg-white shadow-lg rounded-lg z-50 p-2 border">
          <div className="font-bold mb-2">Notifications</div>
          {notifications.length === 0 ? (
            <div className="text-gray-500">No notifications</div>
          ) : (
            notifications.map((n, i) => (
              <div key={i} className="py-1 border-b last:border-b-0 text-sm">{n.message}</div>
            ))
          )}
        </div>
      )}
    </div>
  );
} 