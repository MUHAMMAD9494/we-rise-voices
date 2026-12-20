"use client";

import React, { useEffect, useState } from "react";
import { Smartphone } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

let deferredPrompt: BeforeInstallPromptEvent | null = null;
const listeners = new Set<() => void>();

export function PwaRegistrar() {
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        /* ignore registration errors on unsupported contexts */
      });
    }
    const onPrompt = (e: Event) => {
      e.preventDefault();
      deferredPrompt = e as BeforeInstallPromptEvent;
      listeners.forEach((fn) => fn());
    };
    const onInstalled = () => {
      deferredPrompt = null;
      listeners.forEach((fn) => fn());
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  return null;
}

export function PwaInstallButton() {
  const [available, setAvailable] = useState(Boolean(deferredPrompt));

  useEffect(() => {
    const sync = () => setAvailable(Boolean(deferredPrompt));
    listeners.add(sync);
    sync();
    return () => {
      listeners.delete(sync);
    };
  }, []);

  if (!available) return null;

  const install = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    deferredPrompt = null;
    listeners.forEach((fn) => fn());
  };

  return (
    <button
      type="button"
      onClick={() => void install()}
      className="inline-flex items-center gap-1.5 rounded-full border border-sun-400/40 bg-sun-400/15 px-3 py-1 text-[11px] font-bold text-sun-300 hover:bg-sun-400/25 transition-colors cursor-pointer"
    >
      <Smartphone className="h-3 w-3" />
      <span>Install App</span>
    </button>
  );
}
