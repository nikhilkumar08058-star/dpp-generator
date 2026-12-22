"use client";

import { useEffect, useState } from "react";
import { APP_VERSION } from "@/lib/version";

// Install-wala hissa: "Install app" button DO jagah hamesha saaf dikhega —
// page ke upar header ke paas bhi aur neeche bhi — taaki scroll/cache se
// na chhupe (sirf app ke andar khula ho tab nahi). Chrome install ki
// khabar (beforeinstallprompt) de to dabate hi install khulega; khabar
// na aaye to saaf step dikhenge ki ⋮ menu se kaise install karein.
// Purana cached page phone par atke nahi: service worker har baar
// cache bypass karke check hota hai aur naya version aate hi page
// ek baar taaza khul jata hai. Website ka baaki hissa bilkul waisa hi.
type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: string }>;
};

// Do button (header + neeche) hain, par service worker ek hi baar
// register/update ho aur taaza-page reload bhi ek hi baar ho.
let swSetupDone = false;
let versionCheckDone = false;

// Asli dikkat ye mili: WhatsApp ke andar khula page purana roop pakde
// rehta hai — link dobara dabane par wahi atka page khulta hai, naya
// button dikhta hi nahi. Ilaaj: page khulte hi, aur wapas saamne aate
// hi, server se version milao; naya version ho to page ek baar khud
// taaza khul jaye. Ek version par ek hi baar, ghumta nahi rahega.
function checkForNewVersion() {
  fetch("/api/health", { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : null))
    .then((data) => {
      const serverVersion = data?.version;
      if (!serverVersion || serverVersion === APP_VERSION) return;
      try {
        if (sessionStorage.getItem("dpp-version-refreshed") === serverVersion) return;
        sessionStorage.setItem("dpp-version-refreshed", serverVersion);
      } catch {
        // storage na mile to bhi ek reload theek hai
      }
      window.location.reload();
    })
    .catch(() => {});
}

function setupVersionCheck() {
  if (versionCheckDone) return;
  versionCheckDone = true;
  checkForNewVersion();
  // WhatsApp/browser purana page yaad se wapas laaye (bfcache) ya user
  // dusre app se wapas aaye, tab bhi version milao.
  window.addEventListener("pageshow", () => checkForNewVersion());
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") checkForNewVersion();
  });
}

function setupServiceWorker() {
  if (swSetupDone || !("serviceWorker" in navigator)) return;
  swSetupDone = true;
  const hadController = Boolean(navigator.serviceWorker.controller);
  navigator.serviceWorker
    .register("/sw.js", { updateViaCache: "none" })
    .then((reg) => reg.update())
    .catch(() => {});
  // Naya version control le le to page ek baar taaza kholo, taaki
  // purana cached roop (bina install button wala) atka na rahe.
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!hadController) return;
    try {
      if (sessionStorage.getItem("dpp-sw-refreshed")) return;
      sessionStorage.setItem("dpp-sw-refreshed", "1");
    } catch {
      // storage na mile to bhi ek reload theek hai
    }
    window.location.reload();
  });
}

export default function InstallApp({ variant = "floating" }: { variant?: "floating" | "header" }) {
  const [promptEvent, setPromptEvent] = useState<InstallPromptEvent | null>(null);
  const [hidden, setHidden] = useState(false);
  const [showSteps, setShowSteps] = useState(false);
  const [isIos, setIsIos] = useState(false);

  useEffect(() => {
    setupServiceWorker();
    setupVersionCheck();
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
        // install khabar kaam na kare to step dikhao
      }
      setPromptEvent(null);
    }
    setShowSteps(true);
  };

  const steps = showSteps && (
    <div
      className="max-h-[55dvh] w-[min(320px,calc(100vw-24px))] overflow-y-auto rounded-2xl border-2 border-[#0A2E6E] bg-white p-4 text-left text-[14px] leading-relaxed text-slate-800 shadow-card"
      style={
        variant === "header"
          ? { position: "fixed", left: 12, top: 12, zIndex: 120 }
          : undefined
      }
    >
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
  );

  const button = (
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
        minWidth: variant === "header" ? 132 : 150,
        minHeight: 48,
        padding: "10px 18px",
        borderRadius: 999,
        border: "2px solid #FFD93D",
        background: variant === "header" ? "#FFD93D" : "#0A2E6E",
        color: variant === "header" ? "#0A2E6E" : "#FFFFFF",
        fontSize: 15,
        fontWeight: 800,
        lineHeight: 1.2,
        whiteSpace: "nowrap",
        flexShrink: 0,
      }}
    >
      📲 Install app
    </button>
  );

  if (variant === "header") {
    return (
      <>
        {button}
        {steps}
      </>
    );
  }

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
      {steps}
      {button}
    </div>
  );
}
