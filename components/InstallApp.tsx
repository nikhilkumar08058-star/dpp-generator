"use client";

import { useEffect, useState } from "react";
import { APP_VERSION } from "@/lib/version";
import type { Lang } from "@/lib/i18n";

// Install button EK hi jagah (Batch 4): header me. Pehle header +
// neeche dusra do button the, teacher ulajhta tha kaun sa dabaye.
// Chrome install ki khabar (beforeinstallprompt) de to dabate hi
// install khulega; khabar na aaye to saaf step dikhenge.
//
// Naya version (Batch 4, Problem 23): bina poochhe refresh KABHI
// nahi — aadha bhara kaam ud sakta hai. Naya version mile to neeche
// saaf banner aayega; teacher "Refresh karo" dabayega tabhi page
// taaza khulega. "Baad me" dabaye to us version ke liye banner
// is session me dobara nahi aayega.
type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: string }>;
};

let swSetupDone = false;
let versionCheckDone = false;
let waitingWorker: ServiceWorker | null = null;
const updateListeners = new Set<() => void>();
const notifyUpdate = () => updateListeners.forEach((fn) => fn());

function checkForNewVersion() {
  fetch("/api/health", { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : null))
    .then((data) => {
      const serverVersion = data?.version;
      if (!serverVersion || serverVersion === APP_VERSION) return;
      try {
        if (sessionStorage.getItem("dpp-update-dismissed") === serverVersion) return;
      } catch { /* storage na mile to banner dikhao */ }
      notifyUpdate();
    })
    .catch(() => {});
}

function setupVersionCheck() {
  if (versionCheckDone) return;
  versionCheckDone = true;
  checkForNewVersion();
  window.addEventListener("pageshow", () => checkForNewVersion());
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") checkForNewVersion();
  });
}

function setupServiceWorker() {
  if (swSetupDone || !("serviceWorker" in navigator)) return;
  swSetupDone = true;
  navigator.serviceWorker
    .register("/sw.js", { updateViaCache: "none" })
    .then((reg) => {
      if (reg.waiting && navigator.serviceWorker.controller) {
        waitingWorker = reg.waiting;
        notifyUpdate();
      }
      reg.addEventListener("updatefound", () => {
        const fresh = reg.installing;
        if (!fresh) return;
        fresh.addEventListener("statechange", () => {
          // Naya worker taiyaar hai par purana page chal raha hai —
          // khud refresh nahi, sirf banner se batao.
          if (fresh.state === "installed" && navigator.serviceWorker.controller) {
            waitingWorker = fresh;
            notifyUpdate();
          }
        });
      });
      return reg.update();
    })
    .catch(() => {});
}

export default function InstallApp({ lang = "en" }: { lang?: Lang }) {
  const L = (en: string, wa: string) => (lang === "en" ? en : wa);
  const [promptEvent, setPromptEvent] = useState<InstallPromptEvent | null>(null);
  const [hidden, setHidden] = useState(false);
  const [showSteps, setShowSteps] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [updateReady, setUpdateReady] = useState(false);

  useEffect(() => {
    setupServiceWorker();
    setupVersionCheck();
    const onUpdate = () => setUpdateReady(true);
    updateListeners.add(onUpdate);
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as { standalone?: boolean }).standalone === true;
    if (standalone) setHidden(true);
    setIsIos(/iphone|ipad|ipod/i.test(window.navigator.userAgent));
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setPromptEvent(e as InstallPromptEvent);
    };
    const onInstalled = () => setHidden(true);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      updateListeners.delete(onUpdate);
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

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

  // Refresh sirf teacher ke dabane par (Problem 23).
  const applyUpdate = () => {
    if (waitingWorker) {
      let reloaded = false;
      const reload = () => {
        if (reloaded) return;
        reloaded = true;
        window.location.reload();
      };
      navigator.serviceWorker?.addEventListener("controllerchange", reload);
      waitingWorker.postMessage({ type: "SKIP_WAITING" });
      setTimeout(reload, 1200);
    } else {
      window.location.reload();
    }
  };
  const dismissUpdate = () => {
    setUpdateReady(false);
    fetch("/api/health", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        try {
          if (data?.version)
            sessionStorage.setItem("dpp-update-dismissed", data.version);
        } catch { /* ignore */ }
      })
      .catch(() => {});
  };

  const steps = showSteps && (
    <div
      className="max-h-[55dvh] w-[min(320px,calc(100vw-24px))] overflow-y-auto rounded-2xl border-2 border-[#0A2E6E] bg-white p-4 text-left text-[14px] leading-relaxed text-slate-800 shadow-card"
      style={{ position: "fixed", left: 12, top: 12, zIndex: 120 }}
    >
      <div className="mb-1 flex items-start justify-between gap-2">
        <p className="font-bold text-[#0A2E6E]">
          {L("How to install the app", "App install kaise karein")}</p>
        <button
          type="button"
          aria-label={L("Close steps", "Step band karo")}
          onClick={() => setShowSteps(false)}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[14px] font-bold text-slate-600"
        >
          ✕
        </button>
      </div>
      {isIos ? (
        <ol className="list-decimal space-y-1 pl-5">
          <li>{L("Tap the Share button below", "Neeche Share wala button dabao")}</li>
          <li><b>Add to Home Screen</b> {L("choose this", "chuno")}</li>
          <li><b>Add</b> {L("tap it — Study Point DPP icon will come on the home screen",
            "dabao — home screen par Study Point DPP ka icon ban jayega")}</li>
        </ol>
      ) : (
        <ol className="list-decimal space-y-1 pl-5">
          <li>{L("Open this page in Chrome (if it is open inside WhatsApp, open it in Chrome first)",
            "Ye page Chrome me kholo (WhatsApp ke andar khula hai to pehle Chrome me kholo)")}</li>
          <li>{L("Tap the ⋮ menu at the top", "Upar ⋮ menu dabao")}</li>
          <li><b>Install app</b> {L("or", "ya")} <b>Add to Home screen</b> {L("tap it", "dabao")}</li>
          <li><b>Install</b> {L("say yes — Study Point DPP icon will come on the home screen",
            "par haan karo — home screen par Study Point DPP ka icon ban jayega")}</li>
        </ol>
      )}
    </div>
  );

  return (
    <>
      {!hidden && (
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
            minWidth: 132,
            minHeight: 48,
            padding: "10px 18px",
            borderRadius: 999,
            border: "2px solid #FFD93D",
            background: "#FFD93D",
            color: "#0A2E6E",
            fontSize: 15,
            fontWeight: 800,
            lineHeight: 1.2,
            whiteSpace: "nowrap",
            flexShrink: 0,
          }}
        >
          📲 Install app
        </button>
      )}
      {steps}
      {updateReady && (
        // Banner Talk Me aur taiyaar-paper bar se takraye nahi
        // (Batch C, point 23): phone par dono ke upar, badi screen
        // par Talk Me ke baayein.
        <div role="alert" className="fixed bottom-[160px] left-3 right-3 z-[96] shadow-card lg:bottom-6 lg:left-auto lg:right-[104px] lg:w-[480px]"
          style={{
            background: "#0A2E6E", color: "#fff", borderRadius: 16,
            border: "2px solid #FFD93D", padding: "12px 14px",
          }}>
          <p className="font-black">
            {L("A new version is ready.", "Naya version taiyaar hai.")}</p>
          <p className="mt-1 text-sm">
            {L("Your filled work will not be lost. Tap Refresh when you are ready — the page will not refresh by itself.",
              "Tumhara bhara kaam nahi udega. Jab taiyaar ho tab Refresh dabao — page apne aap refresh nahi hoga.")}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" onClick={applyUpdate}
              className="min-h-[48px] rounded-full px-5 py-2 font-black"
              style={{ background: "#FFD93D", color: "#0A2E6E" }}>
              ↻ {L("Refresh now", "Abhi refresh karo")}</button>
            <button type="button" onClick={dismissUpdate}
              className="min-h-[48px] rounded-full bg-white/15 px-5 py-2 font-black text-white">
              {L("Later", "Baad me")}</button>
          </div>
        </div>
      )}
    </>
  );
}
