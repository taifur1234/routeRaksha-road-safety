import { useEffect, useEffectEvent } from "react";
import { io } from "socket.io-client";
import { useAuth } from "../context/AuthContext";
import { getSocketUrl } from "./notificationApi";
import { getAuthToken } from "./session";

const socket = io(getSocketUrl(), {
  autoConnect: false,
  withCredentials: true,
  auth: (send) => send({ token: getAuthToken() }),
});
const events = ["connect", "notification:new", "notification:read", "notification:delete"];
let subscribers = 0;

export function useNotificationUpdates(onUpdate) {
  const { user } = useAuth();
  const update = useEffectEvent(onUpdate);

  useEffect(() => {
    if (!user?.id) return;
    // Reconcile after reconnects too: events may have been missed while offline.
    const refresh = () => update();
    for (const event of events) socket.on(event, refresh);
    subscribers++;
    const timer = setTimeout(() => socket.connect(), 0);
    return () => {
      clearTimeout(timer);
      for (const event of events) socket.off(event, refresh);
      if (--subscribers === 0) socket.disconnect();
    };
  }, [user?.id]);
}
