'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useSignalR } from '@/hooks/useSignalR';
import { SignalRNotification } from '@/lib/services/signalr';
import { Bell, X } from 'lucide-react';

/**
 * Component for displaying live notifications from SignalR
 * Example usage: Live case updates, assignments, critical alerts
 */
export function LiveNotifications() {
  const { onNotification, markNotificationAsRead } = useSignalR({
    enabled: true,
    autoConnect: true,
  });
  const [notifications, setNotifications] = useState<SignalRNotification[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const autoDismissTimers = useRef<Map<string, NodeJS.Timeout>>(new Map());

  const dismissNotification = useCallback(
    async (notificationId: string) => {
      setNotifications((prev) => prev.filter((n) => n.id !== notificationId));

      try {
        await markNotificationAsRead(notificationId);
      } catch (error) {
        console.error('Failed to mark notification as read:', error);
      }
    },
    [markNotificationAsRead],
  );

  useEffect(() => {
    const timers = autoDismissTimers.current;

    // Subscribe to notifications
    const unsubscribe = onNotification((notification: SignalRNotification) => {
      setNotifications((prev) => [notification, ...prev].slice(0, 10)); // Keep last 10

      // Auto-dismiss after 5 seconds if not critical
      if (notification.type !== 'critical_alert') {
        const timer = setTimeout(() => {
          void dismissNotification(notification.id);
          timers.delete(notification.id);
        }, 5000);
        timers.set(notification.id, timer);
      }
    });

    return () => {
      unsubscribe();
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
    };
  }, [onNotification, dismissNotification]);

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'case_update':
        return '📋';
      case 'assignment':
        return '👤';
      case 'critical_alert':
        return '🚨';
      case 'message':
        return '💬';
      default:
        return '📢';
    }
  };

  const getNotificationColor = (type: string) => {
    switch (type) {
      case 'critical_alert':
        return 'bg-danger-50 border-danger-200';
      case 'assignment':
        return 'bg-info-50 border-info-200';
      case 'case_update':
        return 'bg-success-50 border-success-200';
      default:
        return 'bg-secondary-50 border-secondary-200';
    }
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="relative">
      {/* Notification Bell Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-secondary-600 transition-colors hover:text-primary-600"
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute right-0 top-0 inline-flex -translate-y-1/2 translate-x-1/2 transform items-center justify-center rounded-full bg-danger-600 px-2 py-1 text-xs font-bold leading-none text-ivory">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Notifications Panel */}
      {isOpen && (
        <div className="absolute right-0 z-50 mt-2 w-80 rounded-2xl border-2 border-secondary-100 bg-ivory shadow-lg shadow-primary-500/10">
          <div className="border-b-2 border-secondary-100 p-4">
            <h3 className="flex items-center gap-2 font-semibold text-secondary-900">
              <Bell className="h-4 w-4" />
              Notifications
            </h3>
          </div>

          <div className="max-h-96 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-secondary-500">No notifications yet</p>
              </div>
            ) : (
              <div className="divide-y divide-secondary-100">
                {notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={`border-l-4 p-4 ${getNotificationColor(notification.type)} transition-colors hover:bg-opacity-75`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">{getNotificationIcon(notification.type)}</span>
                          <h4 className="text-sm font-semibold text-secondary-900">
                            {notification.title}
                          </h4>
                          {!notification.read && (
                            <div className="h-2 w-2 rounded-full bg-primary-600" />
                          )}
                        </div>
                        <p className="mt-1 text-sm text-secondary-700">{notification.message}</p>
                        <p className="mt-2 text-xs text-secondary-500">
                          {new Date(notification.createdAt).toLocaleTimeString()}
                        </p>
                      </div>
                      <button
                        onClick={() => dismissNotification(notification.id)}
                        className="text-secondary-400 transition-colors hover:text-secondary-600"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {notifications.length > 0 && (
            <div className="border-t-2 border-secondary-100 p-3">
              <button
                onClick={() => {
                  setNotifications([]);
                  setIsOpen(false);
                }}
                className="w-full rounded-lg px-3 py-2 text-sm font-medium text-secondary-600 transition-colors hover:bg-secondary-50 hover:text-primary-600"
              >
                Clear All
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
