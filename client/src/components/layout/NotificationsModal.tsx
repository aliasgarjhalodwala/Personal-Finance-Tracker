import React, { useState, useEffect } from 'react';
import { X, CheckCheck, AlertTriangle, Bell, Info } from 'lucide-react';
import { AppNotification } from '../../types';
import { notificationsApi } from '../../api/notifications';

interface NotificationsModalProps {
  onClose: () => void;
  onRefreshUnread: () => void;
}

export const NotificationsModal: React.FC<NotificationsModalProps> = ({
  onClose,
  onRefreshUnread
}) => {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchNotifs = async () => {
    try {
      setIsLoading(true);
      const data = await notificationsApi.list();
      setNotifications(data);
    } catch {
      setNotifications([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifs();
  }, []);

  const handleMarkAllRead = async () => {
    try {
      await notificationsApi.markAllRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      onRefreshUnread();
    } catch {
      // ignore
    }
  };

  const handleMarkRead = async (id: string) => {
    try {
      await notificationsApi.markRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: true } : n))
      );
      onRefreshUnread();
    } catch {
      // ignore
    }
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content"
        role="dialog"
        aria-modal="true"
        aria-label="Notifications"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: 460, maxHeight: '82vh' }}
      >
        <div className="modal-head" style={{ marginBottom: 16 }}>
          <div>
            <h2 className="modal-title">Notifications</h2>
            <p className="modal-sub">
              {unreadCount > 0 ? `${unreadCount} unread update${unreadCount === 1 ? '' : 's'}` : 'You’re all caught up.'}
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            {unreadCount > 0 && (
              <button type="button" className="text-link" onClick={handleMarkAllRead}>
                <CheckCheck size={14} />
                <span>Mark all read</span>
              </button>
            )}
            <button type="button" onClick={onClose} className="modal-close" aria-label="Close">
              <X size={16} />
            </button>
          </div>
        </div>

        {isLoading ? (
          <div className="empty-note">Loading notifications…</div>
        ) : notifications.length === 0 ? (
          <div className="notif-empty">
            <div className="notif-empty-icon">
              <Bell size={21} />
            </div>
            <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: 14 }}>Nothing new</div>
            <div style={{ marginTop: 3 }}>Budget alerts and updates will appear here.</div>
          </div>
        ) : (
          <div className="notif-list">
            {notifications.map((n) => {
              const isExceeded = n.type === 'budget_exceeded';
              const isWarning = n.type === 'budget_warning';
              const tone = isExceeded ? 'danger' : isWarning ? 'warning' : 'info';

              return (
                <div
                  key={n.id}
                  className={`notif-row ${!n.read ? 'unread' : ''}`}
                  role={!n.read ? 'button' : undefined}
                  tabIndex={!n.read ? 0 : undefined}
                  onClick={() => !n.read && handleMarkRead(n.id)}
                  onKeyDown={(e) => {
                    if (!n.read && (e.key === 'Enter' || e.key === ' ')) {
                      e.preventDefault();
                      handleMarkRead(n.id);
                    }
                  }}
                >
                  <span className={`notif-icon ${tone}`}>
                    {isExceeded || isWarning ? <AlertTriangle size={17} /> : <Info size={17} />}
                  </span>

                  <div className="notif-body">
                    <div className="notif-title-row">
                      <span className="notif-title">{n.title}</span>
                      {!n.read && <span className="notif-dot" />}
                    </div>
                    <p className="notif-msg">{n.message}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
