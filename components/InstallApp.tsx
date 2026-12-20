"use client";

import { useEffect, useState } from "react";

// Sirf install-wala hissa: phone Chrome install ki anumati de to
// chhota "Install app" button dikhe; app pehle se khula ho ya user
// band kar de to nahi dikhe. Website ka baaki hissa bilkul waisa hi.
type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: string }>;
};

export default function InstallApp() {
  const [promptEvent, setPromptEvent] = useState<InstallPromptEvent | null>(null);
  const [hidden, setHidden] = useState(true);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as { standalone?: boolean }).standalone === true;
    if (standalone || sessionStorage.getItem("dpp-install-dismissed")) return;
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setPromptEvent(e as InstallPromptEvent);
      setHidden(false);
    };
    const onInstalled = () => setHidden(true);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (hidden || !promptEvent) return null;

  return (
    <div className="fixed bottom-[76px] left-2 z-50 flex items-center gap-1 lg:bottom-6 lg:left-6">
      <button
        type="button"
        onClick={async () => {
          await promptEvent.prompt();
          await promptEvent.userChoice.catch(() => null);
          setHidden(true);
        }}
        className="rounded-full px-4 py-2 text-[14px] font-bold text-white shadow-card"
        style={{ background: "#0A2E6E" }}
      >
        📲 Install app
      </button>
      <button
        type="button"
        aria-label="Install button band karo"
        onClick={() => {
          sessionStorage.setItem("dpp-install-dismissed", "1");
          setHidden(true);
        }}
        className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-[14px] font-bold text-slate-600 shadow-card"
      >
        ✕
      </button>
    </div>
  );
}
