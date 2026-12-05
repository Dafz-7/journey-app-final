"use client";

import { Compass, Home, Sparkles, User, Wallet } from "lucide-react";
import { useApp, type Tab } from "@/lib/store";

const items: { key: Tab; label: string; Icon: typeof Home }[] = [
  { key: "home", label: "Home", Icon: Home },
  { key: "trips", label: "Trips", Icon: Compass },
  { key: "chat", label: "AI Plan", Icon: Sparkles },
  { key: "budget", label: "Budget", Icon: Wallet },
  { key: "profile", label: "Profile", Icon: User },
];

export function TabBar() {
  const { tab, setTab } = useApp();
  return (
    <nav className="liquid-glass-dock absolute inset-x-0 bottom-0 z-40 px-4 pb-[max(env(safe-area-inset-bottom),0.5rem)] pt-2">
      <div className="mx-auto flex max-w-xs items-center justify-between">
        {items.map(({ key, label, Icon }) => {
          const active = tab === key;
          if (key === "chat") {
            return (
              <button key={key} onClick={() => setTab(key)} className="spring-tap relative -top-3 flex flex-col items-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-tr from-emerald-700 to-teal-400 text-white shadow-lg shadow-emerald-700/30">
                  <Icon size={20} />
                </div>
                <span className="-mt-0.5 text-[9px] font-bold text-emerald-800">{label}</span>
              </button>
            );
          }
          return (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`spring-tap flex w-12 flex-col items-center gap-0.5 py-1 ${active ? "text-emerald-700" : "text-slate-400"}`}
            >
              <Icon size={20} />
              <span className={`text-[9px] ${active ? "font-bold" : "font-medium"}`}>{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
