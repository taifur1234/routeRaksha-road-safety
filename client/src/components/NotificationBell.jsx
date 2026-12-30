import { useNotificationUpdates } from "../utils/useNotificationUpdates";
import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  deleteNotification,
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "../utils/notificationApi";

function BellIcon() {
  return (
    <svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  );
}

function NotificationBell({ enabled = true }) {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [error, setError] = useState("");
  const menuRef = useRef(null);
  const requestId = useRef(0);

  const refreshNotifications = useCallback(async () => {
    if (!enabled) {
      return;
    }

    const id = ++requestId.current;
    try {
      const data = await listNotifications({ page: 1, limit: 6 });
      if (id !== requestId.current) return;
      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
      setError("");
    } catch (err) {
      if (id === requestId.current) setError(err.message || "Notifications unavailable.");
    }
  }, [enabled]);

  useNotificationUpdates(refreshNotifications);

  useEffect(() => {
    if (!enabled) return;
    const timer = setTimeout(refreshNotifications, 0);
    return () => clearTimeout(timer);
  }, [enabled, refreshNotifications]);

  useEffect(() => {
    function closeOnOutsideClick(event) {
      if (!menuRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", closeOnOutsideClick);
    }

    return () => document.removeEventListener("mousedown", closeOnOutsideClick);
  }, [isOpen]);

  async function changeNotification(operation, id) {
    try {
      await operation(id);
      await refreshNotifications();
    } catch (err) {
      setError(err.message || "Could not update notifications.");
    }
  }

  if (!enabled) {
    return null;
  }

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        aria-label="Open notifications"
        onClick={() => setIsOpen((current) => !current)}
        className="relative grid size-11 place-items-center rounded-full border border-[#d8e5d3] bg-[#f1f6f0] text-[#173a0b] transition hover:border-[#9cec6d] hover:bg-[#e5eedf]"
      >
        <BellIcon />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 grid min-w-5 place-items-center rounded-full bg-red-600 px-1 text-[10px] font-black text-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-3 w-80 max-h-[75svh] overflow-y-auto rounded-lg border border-[#d8e5d3] bg-[#fbfcfa] p-3 shadow-[0_24px_60px_rgba(16,47,0,0.16)]">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-black text-[#173a0b]">Notifications</p>
            <button type="button" onClick={() => changeNotification(markAllNotificationsRead)} className="text-xs font-black text-[#46623d]">
              Mark all read
            </button>
          </div>

          {error && <p className="mt-3 rounded-lg bg-red-50 p-3 text-xs font-bold text-red-700">{error}</p>}

          <div className="mt-3 grid gap-2">
            {notifications.length ? (
              notifications.map((notification) => (
                <article key={notification.id} className={`rounded-lg border p-3 ${notification.isRead ? "border-[#d8e5d3] bg-white" : "border-[#9cec6d] bg-[#efffe8]"}`}>
                  <p className="text-sm font-black text-[#173a0b]">{notification.title}</p>
                  <p className="mt-1 line-clamp-2 text-xs font-semibold leading-5 text-[#46623d]">{notification.message}</p>
                  <div className="mt-2 flex gap-2">
                    {!notification.isRead && (
                      <button type="button" onClick={() => changeNotification(markNotificationRead, notification.id)} className="text-[11px] font-black text-[#173a0b]">
                        Read
                      </button>
                    )}
                    <button type="button" onClick={() => changeNotification(deleteNotification, notification.id)} className="text-[11px] font-black text-red-700">
                      Delete
                    </button>
                  </div>
                </article>
              ))
            ) : (
              <p className="rounded-lg bg-[#f7faf6] p-3 text-sm font-bold text-[#46623d]">No notifications yet.</p>
            )}
          </div>

          <Link
            to="/notifications"
            onClick={() => setIsOpen(false)}
            className="mt-3 flex min-h-10 items-center justify-center rounded-full bg-[#173a0b] px-4 text-xs font-black text-white"
          >
            View all
          </Link>
        </div>
      )}
    </div>
  );
}

export default NotificationBell;
