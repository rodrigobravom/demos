"use client";

import { useEffect } from "react";

// Registra o service worker que recebe áudios pelo "Compartilhar" do Android.
export function RegisterSW() {
  useEffect(() => {
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);
  return null;
}
