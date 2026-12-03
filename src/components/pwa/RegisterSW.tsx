"use client";

import { useEffect } from "react";

// Registers the service worker so the site can be installed as an app (PWA).
export default function RegisterSW() {
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // PWA install is a progressive enhancement; ignore failures
      });
    }
  }, []);
  return null;
}
