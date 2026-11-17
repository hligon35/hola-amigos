import { useEffect } from "react";
import { Platform } from "react-native";
export function WebOffline() {
  useEffect(() => {
    if (
      Platform.OS === "web" &&
      typeof navigator !== "undefined" &&
      "serviceWorker" in navigator &&
      !__DEV__
    ) {
      void navigator.serviceWorker.register("/sw.js").catch(() => {
        /* Online play remains available if caching is unavailable. */
      });
    }
  }, []);
  return null;
}
