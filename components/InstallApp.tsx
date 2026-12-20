"use client";

import { useEffect, useState } from "react";

// Install-wala hissa: "Install app" button HAMESHA saaf dikhega
// (sirf app ke andar khula ho tab nahi). Chrome install ki khabar
// (beforeinstallprompt) de to dabate hi install khulega; khabar na
// aaye to saaf step dikhenge ki ⋮ menu se kaise install karein.
// Website ka baaki hissa bilkul waisa hi.
type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: string }>;
};

export default function InstallApp() {
  const [promptEvent, setPromptEvent] = useState<InstallPromptEvent | null>(null);
  const [hidden, setHidden] = useState(false);
  const [showSteps, setShowSteps] = useState(false);
  const [isIos, setIsIos] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as { standalone?: boolean }).standalone === true;
    if (standalone) {
      setHidden(true);
      return;
    }
    setIsIos(/iphone|ipad|ipod/i.test(window.navigator.userAgent));
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setPromptEvent(e as InstallPromptEvent);
    };
    const onInstalled = () => setHidden(true);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (hidden) return null;

  const onInstallClick = async () => {
    if (promptEvent) {
      try {
        await promptEvent.prompt();
        const choice = await promptEvent.userChoice.catch(() => null);
        if (choice?.outcome === "accepted") {
          setHidden(true);
          return;
        }
      } catch {
        // install khabar kaam na kare to neeche step dikhao
      }
      setPromptEvent(null);
    }
    setShowSteps(true);
  };

  return (
    <div
      className="flex flex-col items-start gap-2"
      style={{
        position: "fixed",
        left: 12,
        bottom: "calc(88px + env(safe-area-inset-bottom, 0px))",
        zIndex: 95,
        maxWidth: "calc(100vw - 24px)",
      }}
    >
      {showSteps && (
        <div className="max-h-[55dvh] w-[min(320px,calc(100vw-24px))] overflow-y-auto rounded-2xl border-2 border-[#0A2E6E] bg-white p-4 text-[14px] leading-relaxed text-slate-800 shadow-card">
          <div className="mb-1 flex items-start justify-between gap-2">
            <p className="font-bold text-[#0A2E6E]">App install kaise karein</p>
            <button
              type="button"
              aria-label="Step band karo"
              onClick={() => setShowSteps(false)}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[14px] font-bold text-slate-600"
            >
              ✕
            </button>
          </div>
          {isIos ? (
            <ol className="list-decimal space-y-1 pl-5">
              <li>Neeche <b>Share</b> wala button dabao</li>
              <li><b>Add to Home Screen</b> chuno</li>
              <li><b>Add</b> dabao — home screen par Study Point DPP ka icon ban jayega</li>
            </ol>
          ) : (
            <ol className="list-decimal space-y-1 pl-5">
              <li>Ye page <b>Chrome</b> me kholo (WhatsApp ke andar khula hai to pehle Chrome me kholo)</li>
              <li>Upar <b>⋮ menu</b> dabao</li>
              <li><b>Install app</b> ya <b>Add to Home screen</b> dabao</li>
              <li><b>Install</b> par haan karo — home screen par Study Point DPP ka icon ban jayega</li>
            </ol>
          )}
        </div>
      )}
      <button
        type="button"
        onClick={onInstallClick}
        aria-label="Install app"
        className="shadow-card"
        style={{
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
          minWidth: 150,
          minHeight: 48,
          padding: "10px 18px",
          borderRadius: 999,
          border: "2px solid #FFD93D",
          background: "#0A2E6E",
          color: "#FFFFFF",
          fontSize: 15,
          fontWeight: 800,
          lineHeight: 1.2,
          whiteSpace: "nowrap",
          flexShrink: 0,
        }}
      >
        📲 Install app
      </button>
    </div>
  );
}
