import { useState, useEffect, useRef } from 'react';
import { Menu, Bell, AlertTriangle, AlertCircle, Check, Trash2, Info } from 'lucide-react';
import useUiStore from '../../store/uiStore';
import env from '../../config/env';
import * as notificationService from '../../services/notificationService';
import { cn } from '../../lib/cn';

function formatTime(dateStr) {
  const date = new Date(dateStr);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' - ' + date.toLocaleDateString();
}

export default function Topbar({ title }) {
  const { toggleMobileMenu } = useUiStore();
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isMonitorEnabled, setIsMonitorEnabled] = useState(false);
  const dropdownRef = useRef(null);

  const fetchNotifications = async () => {
    try {
      const res = await notificationService.getNotifications();
      if (res.success) {
        setNotifications(res.data.notifications);
        setUnreadCount(res.data.unreadCount);
        if (res.data.isMonitorEnabled !== undefined) {
          setIsMonitorEnabled(res.data.isMonitorEnabled);
        }
      }
    } catch {
      // fail silently for background polling
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowNotifications(false);
      }
    };
    if (showNotifications) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showNotifications]);

  const handleMarkAsRead = async (id) => {
    await notificationService.markAsRead(id);
    fetchNotifications();
  };

  const handleMarkAllRead = async () => {
    await notificationService.markAllAsRead();
    fetchNotifications();
  };

  const handleClearAll = async () => {
    await notificationService.clearAll();
    fetchNotifications();
    setShowNotifications(false);
  };

  const handleToggleMonitor = async () => {
    const newState = !isMonitorEnabled;
    setIsMonitorEnabled(newState); // optimistic update
    try {
      await notificationService.toggleMonitor(newState);
      fetchNotifications();
    } catch {
      setIsMonitorEnabled(!newState); // revert on error
    }
  };

  return (
    <header className="sticky top-0 z-30 flex items-center gap-4 h-16 px-4 lg:px-6 bg-zinc-950/80 backdrop-blur-xl border-b border-zinc-800">
      {/* Mobile menu toggle */}
      <button
        onClick={toggleMobileMenu}
        className="lg:hidden p-2 rounded-lg hover:bg-zinc-800 text-zinc-400 transition-colors"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Title */}
      <h1 className="text-lg font-semibold text-zinc-100 truncate">
        {title || env.APP_NAME}
      </h1>

      <div className="flex-1" />

      {/* Notifications */}
      <div className="relative" ref={dropdownRef}>
        <button
          onClick={() => setShowNotifications(!showNotifications)}
          className={cn(
            "p-2 rounded-lg transition-colors relative",
            showNotifications ? "bg-zinc-800 text-zinc-200" : "hover:bg-zinc-800 text-zinc-400"
          )}
        >
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-zinc-950"></span>
          )}
        </button>

        {showNotifications && (
          <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] bg-zinc-900 border border-zinc-800 rounded-xl shadow-2xl overflow-hidden z-50 flex flex-col max-h-[80vh]">
            <div className="px-4 py-3 border-b border-zinc-800 flex items-center justify-between bg-zinc-900">
              <h3 className="font-semibold text-zinc-100">Notifications</h3>
              {unreadCount > 0 && (
                <button
                  onClick={handleMarkAllRead}
                  className="text-xs text-violet-400 hover:text-violet-300 transition-colors flex items-center gap-1"
                >
                  <Check className="w-3.5 h-3.5" />
                  Mark all read
                </button>
              )}
            </div>

            <div className="overflow-y-auto flex-1 p-2 space-y-1 bg-zinc-950/50">
              {notifications.length === 0 ? (
                <div className="px-4 py-8 text-center text-zinc-500 text-sm">
                  Tidak ada notifikasi
                </div>
              ) : (
                notifications.map((notif) => (
                  <div
                    key={notif.id}
                    className={cn(
                      "p-3 rounded-lg text-sm transition-colors group relative",
                      notif.is_read ? "bg-transparent hover:bg-zinc-900" : "bg-zinc-900 border-l-2 border-violet-500"
                    )}
                  >
                    <div className="flex gap-3">
                      <div className="flex-shrink-0 mt-0.5">
                        {notif.type === 'ERROR' ? (
                          <AlertCircle className="w-4 h-4 text-red-400" />
                        ) : notif.type === 'WARNING' ? (
                          <AlertTriangle className="w-4 h-4 text-amber-400" />
                        ) : (
                          <Info className="w-4 h-4 text-blue-400" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0 pr-6">
                        <p className={cn("font-medium", notif.is_read ? "text-zinc-300" : "text-zinc-100")}>
                          {notif.title}
                        </p>
                        <p className="text-zinc-400 text-xs mt-1 leading-relaxed">
                          {notif.message}
                        </p>
                        <p className="text-zinc-600 text-[10px] mt-2">
                          {formatTime(notif.created_at)}
                        </p>
                      </div>
                    </div>
                    {!notif.is_read && (
                      <button
                        onClick={() => handleMarkAsRead(notif.id)}
                        className="absolute top-3 right-3 p-1 rounded hover:bg-zinc-800 text-zinc-500 hover:text-zinc-300 opacity-0 group-hover:opacity-100 transition-all"
                        title="Tandai sudah dibaca"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>

            {notifications.length > 0 && (
              <div className="p-2 border-t border-zinc-800 bg-zinc-900">
                <button
                  onClick={handleClearAll}
                  className="w-full flex items-center justify-center gap-2 py-2 text-xs font-medium text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Hapus Semua Notifikasi
                </button>
              </div>
            )}
            <div className="px-4 py-3 border-t border-zinc-800 bg-zinc-950/80 flex items-center justify-between">
              <span className="text-xs text-zinc-400 font-medium">PM2 Auto-Monitor</span>
              <button
                onClick={handleToggleMonitor}
                className={cn(
                  "relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2 focus:ring-offset-zinc-900",
                  isMonitorEnabled ? "bg-violet-500" : "bg-zinc-700"
                )}
              >
                <span
                  className={cn(
                    "inline-block h-3 w-3 transform rounded-full bg-white transition-transform",
                    isMonitorEnabled ? "translate-x-5" : "translate-x-1"
                  )}
                />
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
