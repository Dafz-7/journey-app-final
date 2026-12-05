"use client";

import { Check } from "lucide-react";
import { useEffect, useState } from "react";
import { useApp } from "@/lib/store";
import { InstallBanner } from "./InstallPrompt";
import { TabBar } from "./TabBar";

function StatusBar() {
  const [time, setTime] = useState("9:41");
  useEffect(() => {
    const tick = () => {
      const d = new Date();
      setTime(`${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`);
    };
    tick();
    const i = setInterval(tick, 30000);
    return () => clearInterval(i);
  }, []);
  // Fake iOS status bar + Dynamic Island: desktop frame only.
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-50 hidden items-center justify-between px-8 pt-3 md:flex">
      <span className="text-[13px] font-semibold text-slate-800">{time}</span>
      <div className="h-[29px] w-[96px] rounded-full bg-black" />
      <span className="text-[11px] font-semibold text-slate-800">5G ▮</span>
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const { toast } = useApp();
  return (
    // Outer dark stage + bezel only from md: up. Phones get the app edge-to-edge.
    <div className="md:flex md:min-h-screen md:items-center md:justify-center md:py-6">
      <div className="relative mx-auto h-[100dvh] w-full md:h-[852px] md:w-[393px] md:rounded-[55px] md:bg-black md:p-[11px] md:shadow-phone">
        <div className="relative flex h-full w-full flex-col overflow-hidden bg-journey-sand md:rounded-[44px]">
          <StatusBar />
          <InstallBanner />
          {toast && (
            <div className="absolute inset-x-4 top-[max(env(safe-area-inset-top),0.75rem)] z-[70] flex items-center gap-3 rounded-2xl bg-slate-900/90 p-3 text-white shadow-xl backdrop-blur md:top-14">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400">
                <Check size={16} />
              </div>
              <span className="text-xs font-medium leading-tight">{toast}</span>
            </div>
          )}
          <main className="relative min-h-0 flex-1 pt-[max(env(safe-area-inset-top),0.75rem)] md:pt-12">{children}</main>
          <TabBar />
        </div>
      </div>
    </div>
  );
}
