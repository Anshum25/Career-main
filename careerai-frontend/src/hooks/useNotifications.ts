import { useState, useEffect, useCallback, useRef } from 'react';

export interface Notification {
  id: string;
  message: string;
  url?: string;
  is_read: boolean;
  created_at: string;
}

interface UseNotificationsResult {
  notifications: Notification[];
  loading: boolean;
  error: string | null;
  markAsRead: (id: string) => Promise<void>;
  markAsUnread: (id: string) => Promise<void>;
  deleteNotification: (id: string) => Promise<void>;
}

export function useNotifications(jwtToken: string): UseNotificationsResult {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const wsRef = useRef<WebSocket | null>(null);

  // Fetch notifications from REST API
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    fetch('/api/notifications/', {
      headers: { Authorization: `Bearer ${jwtToken}` },
      signal: controller.signal,
    })
      .then(async (res) => {
        if (!res.ok) throw new Error('Failed to fetch notifications');
        const data = await res.json();
        setNotifications(data);
        setError(null);
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err.message);
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, [jwtToken]);

  // WebSocket for real-time notifications
  useEffect(() => {
    if (!jwtToken) return;
    const wsUrl = `${window.location.protocol === 'https:' ? 'wss' : 'ws'}://${window.location.host}/ws/notifications/?token=${jwtToken}`;
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;
    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        setNotifications((prev) => [data, ...prev]);
      } catch (e) {
        // Ignore malformed
      }
    };
    ws.onerror = () => ws.close();
    return () => ws.close();
  }, [jwtToken]);

  // Mark as read
  const markAsRead = useCallback(async (id: string) => {
    await fetch(`/api/notifications/${id}/`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${jwtToken}`,
      },
      body: JSON.stringify({ is_read: true }),
    });
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
  }, [jwtToken]);

  // Mark as unread
  const markAsUnread = useCallback(async (id: string) => {
    await fetch(`/api/notifications/${id}/`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${jwtToken}`,
      },
      body: JSON.stringify({ is_read: false }),
    });
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: false } : n)));
  }, [jwtToken]);

  // Delete notification
  const deleteNotification = useCallback(async (id: string) => {
    await fetch(`/api/notifications/${id}/`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${jwtToken}` },
    });
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, [jwtToken]);

  return { notifications, loading, error, markAsRead, markAsUnread, deleteNotification };
}