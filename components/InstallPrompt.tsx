"use client";

import { Download, Maximize, Share, X } from "lucide-react";
import { useEffect, useState } from "react";

interface BIPEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: string }>;
}

export function useInstall() {
  const [evt, setEvt] = useState<BIPEvent | null>(null);
  const [standalone, setStandalone] = useState(true); // assume installed until proven otherwise (avoids flash)
  const [ios, setIos] = useState(false);
  const [canFullscreen, setCanFullscreen] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      window.matchMedia("(display-mode: fullscreen)").matches ||
      (navigator as unknown as { standalone?: boolean }).standalone === true;
    setStandalone(isStandalone);
    setIos(/iphone|ipad|ipod/i.test(navigator.userAgent));
    setCanFullscreen(!!document.fullscreenEnabled);
    const onBip = (e: Event) => {
      e.preventDefault();
      setEvt(e as BIPEvent);
    };
    const onInstalled = () => setStandalone(true);
    window.addEventListener("beforeinstallprompt", onBip);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBip);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const install = async () => {
    if (!evt) return;
    await evt.prompt();
    await evt.userChoice;
    setEvt(null);
  };
  const fullscreen = () => document.documentElement.requestFullscreen?.().catch(() => {});

  return { standalone, ios, canInstall: !!evt, install, canFullscreen, fullscreen };
}

/** Small mobile-only banner shown when running inside a browser tab (e.g. after scanning the QR code). */
export function InstallBanner() {
  const { standalone, ios, canInstall, install, canFullscreen, fullscreen } = useInstall();
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    setDismissed(sessionStorage.getItem("journey-install-dismissed") === "1");
  }, []);

  if (standalone || dismissed) return null;
  // Only helpful on touch/mobile; hidden inside the desktop phone frame.
  const close = () => {
    sessionStorage.setItem("journey-install-dismissed", "1");
    setDismissed(true);
  };

  return (
    <div className="absolute inset-x-3 top-[max(env(safe-area-inset-top),0.5rem)] z-[60] flex items-start gap-2.5 rounded-2xl bg-slate-900/95 p-3 text-white shadow-xl backdrop-blur md:hidden">
      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300">
        {ios ? <Share size={16} /> : <Download size={16} />}
      </div>
      <div className="flex-1 text-[12px] leading-snug">
        <p className="font-bold">Get the full-screen app experience</p>
        {ios ? (
          <p className="text-slate-300">
            Tap <Share size={11} className="mx-0.5 inline" /> Share, then <b>Add to Home Screen</b>.
          </p>
        ) : canInstall ? (
          <button onClick={install} className="mt-1.5 rounded-lg bg-emerald-500 px-3 py-1 text-[11px] font-bold text-white">
            Install app
          </button>
        ) : (
          <p className="text-slate-300">Open the browser menu and choose <b>Install app</b> / <b>Add to Home screen</b>.</p>
        )}
        {canFullscreen && !ios && (
          <button onClick={fullscreen} className="ml-2 mt-1.5 inline-flex items-center gap-1 rounded-lg bg-white/15 px-3 py-1 text-[11px] font-semibold">
            <Maximize size={11} /> Fullscreen
          </button>
        )}
      </div>
      <button onClick={close} aria-label="Dismiss" className="text-slate-400">
        <X size={16} />
      </button>
    </div>
  );
}
