import axios from "axios";

export const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/$/, "");

// Shared Axios client with cookie credentials enabled for JWT sessions
export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

/**
 * Subscribe to real-time backend updates over Server-Sent Events (SSE).
 * Returns a cleanup function suitable for useEffect.
 */
export function subscribeToRealtime(handlers = {}) {
  const source = new EventSource(`${API_URL}/api/events/stream`, {
    withCredentials: true,
  });

  const listeners = [];

  for (const [eventName, handler] of Object.entries(handlers)) {
    if (typeof handler !== "function") continue;
    const listener = (event) => {
      try {
        const data = event.data ? JSON.parse(event.data) : {};
        handler(data);
      } catch {
        handler({});
      }
    };
    source.addEventListener(eventName, listener);
    listeners.push([eventName, listener]);
  }

  return () => {
    for (const [eventName, listener] of listeners) {
      source.removeEventListener(eventName, listener);
    }
    source.close();
  };
}
