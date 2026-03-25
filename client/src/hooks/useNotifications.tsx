import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';

export type NotifType = 'success' | 'error' | 'warning' | 'info';

export interface Notification {
  id: string;
  type: NotifType;
  title: string;
  message: string;
  read: boolean;
  timestamp: Date;
}

interface NotifCtx {
  notifications: Notification[];
  unreadCount: number;
  add: (type: NotifType, title: string, message: string) => void;
  markRead: (id: string) => void;
  markAllRead: () => void;
  remove: (id: string) => void;
}

const Ctx = createContext<NotifCtx | null>(null);

const SEED: Notification[] = [
  { id: 'n1', type: 'warning', title: 'Pending Review', message: 'INT-003 Intelligence Collection Methods requires KM approval.', read: false, timestamp: new Date(Date.now() - 1000 * 60 * 12) },
  { id: 'n2', type: 'success', title: 'Document Published', message: 'FM-001 Urban Warfare Fundamentals is now live.', read: false, timestamp: new Date(Date.now() - 1000 * 60 * 45) },
  { id: 'n3', type: 'info', title: 'New Enrollment', message: 'SGT Okafor enrolled in Advanced Marksmanship.', read: false, timestamp: new Date(Date.now() - 1000 * 60 * 90) },
  { id: 'n4', type: 'info', title: 'Course Reminder', message: 'CRS-004 Counter-IED session starts in 2 hours.', read: true, timestamp: new Date(Date.now() - 1000 * 60 * 180) },
  { id: 'n5', type: 'success', title: 'Backup Complete', message: 'System backup completed — 148 records secured.', read: true, timestamp: new Date(Date.now() - 1000 * 60 * 360) },
];

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<Notification[]>(SEED);

  const add = useCallback((type: NotifType, title: string, message: string) => {
    setNotifications(prev => [{
      id: `n-${Date.now()}`,
      type, title, message,
      read: false,
      timestamp: new Date(),
    }, ...prev]);
  }, []);

  const markRead = useCallback((id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  }, []);

  const markAllRead = useCallback(() => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  }, []);

  const remove = useCallback((id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <Ctx.Provider value={{ notifications, unreadCount, add, markRead, markAllRead, remove }}>
      {children}
    </Ctx.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useNotifications must be inside NotificationProvider');
  return ctx;
}

function timeAgo(date: Date): string {
  const diff = (Date.now() - date.getTime()) / 1000;
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

const TYPE_STYLES: Record<NotifType, { icon: string; dot: string; bg: string }> = {
  success: { icon: '✓', dot: 'bg-p-400', bg: 'bg-p-50' },
  error:   { icon: '✕', dot: 'bg-red-400', bg: 'bg-red-50' },
  warning: { icon: '!', dot: 'bg-amber-400', bg: 'bg-amber-50' },
  info:    { icon: 'i', dot: 'bg-blue-400', bg: 'bg-blue-50' },
};

interface NotificationPanelProps {
  onClose: () => void;
}

export function NotificationPanel({ onClose }: NotificationPanelProps) {
  const { notifications, unreadCount, markRead, markAllRead, remove } = useNotifications();

  return (
    <div className="absolute right-0 top-full mt-2 w-80 bg-white border border-gray-100 rounded-xl shadow-xl shadow-black/10 z-50 overflow-hidden animate-fade-up">
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <p className="text-sm font-bold text-gray-900">Notifications</p>
          {unreadCount > 0 && (
            <span className="badge badge-green">{unreadCount} new</span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <button onClick={markAllRead} className="text-xs text-p-600 hover:underline">
              Mark all read
            </button>
          )}
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-base">×</button>
        </div>
      </div>

      <div className="max-h-96 overflow-y-auto">
        {notifications.length === 0 ? (
          <div className="py-10 text-center text-xs text-gray-400">No notifications</div>
        ) : (
          notifications.map(notif => {
            const style = TYPE_STYLES[notif.type];
            return (
              <div
                key={notif.id}
                className={`flex items-start gap-3 px-4 py-3 border-b border-gray-50 transition-colors hover:bg-gray-50 ${!notif.read ? style.bg : ''}`}
                onClick={() => markRead(notif.id)}
              >
                <div className={`w-6 h-6 rounded-full ${style.dot} text-white text-[10px] font-bold flex items-center justify-center flex-shrink-0 mt-0.5`}>
                  {style.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-gray-900">{notif.title}</p>
                  <p className="text-xs text-gray-500 leading-relaxed mt-0.5">{notif.message}</p>
                  <p className="text-[10px] text-gray-400 mt-1">{timeAgo(notif.timestamp)}</p>
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  {!notif.read && <div className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />}
                  <button
                    onClick={e => { e.stopPropagation(); remove(notif.id); }}
                    className="text-gray-300 hover:text-gray-500 text-xs ml-1"
                  >
                    ×
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
