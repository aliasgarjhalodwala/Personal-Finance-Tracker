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

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="bottom-sheet" onClick={(e) => e.stopPropagation()} style={{ maxHeight: '80%' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <h2 style={{ fontSize: 18, fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
              Notifications
            </h2>
            {notifications.some((n) => !n.read) && (
              <button
                onClick={handleMarkAllRead}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--primary)',
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4
                }}
              >
                <CheckCheck size={14} />
                <span>Mark all read</span>
              </button>
            )}
          </div>

          <button
            onClick={onClose}
            style={{
              width: 32,
              height: 32,
              borderRadius: 16,
              border: 'none',
              backgroundColor: 'var(--bg-input)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer'
            }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Notifications List */}
        {isLoading ? (
          <div style={{ padding: '30px 0', textAlign: 'center', color: 'var(--text-muted)' }}>Loading...</div>
        ) : notifications.length === 0 ? (
          <div style={{ padding: '40px 0', textAlign: 'center', color: 'var(--text-muted)' }}>
            No notifications right now.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {notifications.map((n) => {
              const isExceeded = n.type === 'budget_exceeded';
              const isWarning = n.type === 'budget_warning';

              return (
                <div
                  key={n.id}
                  onClick={() => !n.read && handleMarkRead(n.id)}
                  className="card"
                  style={{
                    padding: 14,
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 12,
                    cursor: !n.read ? 'pointer' : 'default',
                    opacity: n.read ? 0.7 : 1,
                    backgroundColor: !n.read ? 'var(--bg-card)' : 'var(--bg-card-subtle)',
                    borderLeft: !n.read
                      ? `4px solid ${isExceeded ? '#EF4444' : isWarning ? '#F59E0B' : 'var(--primary)'}`
                      : '1px solid var(--border-subtle)'
                  }}
                >
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 18,
                      backgroundColor: isExceeded
                        ? '#FEF2F2'
                        : isWarning
                        ? '#FEF3C7'
                        : 'var(--primary-light)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: isExceeded
                        ? '#EF4444'
                        : isWarning
                        ? '#F59E0B'
                        : 'var(--primary)',
                      flexShrink: 0
                    }}
                  >
                    {isExceeded || isWarning ? <AlertTriangle size={18} /> : <Info size={18} />}
                  </div>

                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)' }}>
                        {n.title}
                      </span>
                      {!n.read && (
                        <span style={{ width: 7, height: 7, borderRadius: '50%', backgroundColor: 'var(--primary)' }} />
                      )}
                    </div>
                    <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 3, lineHeight: 1.4 }}>
                      {n.message}
                    </p>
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
