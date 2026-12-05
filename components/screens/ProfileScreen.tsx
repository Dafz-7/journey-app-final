"use client";

import { Download, Maximize, PiggyBank, RotateCcw } from "lucide-react";
import { useInstall } from "@/components/InstallPrompt";
import { formatIDR } from "@/lib/budget";
import { useApp } from "@/lib/store";

export function ProfileScreen() {
  const { saved, savingsGoal, deposit, reset, showToast } = useApp();
  const { standalone, ios, canInstall, install, canFullscreen, fullscreen } = useInstall();

  return (
    <div className="no-scrollbar h-full space-y-4 overflow-y-auto px-6 pb-28 pt-2">
      <div className="flex items-center gap-3.5 rounded-3xl border border-slate-100 bg-white p-3.5 shadow-ios-card">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-400 text-base font-extrabold text-white">R</div>
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold text-slate-900">Rofi (Muhammad Dafi)</h3>
            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">Journey+</span>
          </div>
          <p className="text-[11px] font-medium text-slate-400">Undergraduate • BINUS International</p>
        </div>
      </div>

      <div className="rounded-3xl bg-gradient-to-br from-slate-900 to-emerald-950 p-4 text-white shadow-ios-card">
        <div className="mb-2 flex items-center justify-between">
          <span className="rounded-full border border-emerald-400/30 bg-emerald-500/30 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300">Journey+ Premium</span>
          <span className="text-xs font-bold text-slate-300">Rp 50.000 / month</span>
        </div>
        <p className="text-[11px] leading-relaxed text-slate-300">AI co-planner, zero ads, group bill splitting and trip savings installments.</p>
      </div>

      {!standalone && (
        <div className="space-y-2 rounded-3xl border border-emerald-100 bg-emerald-50 p-4">
          <h5 className="text-xs font-bold text-emerald-950">Use Journey like a real app</h5>
          <p className="text-[11px] text-emerald-800/80">
            {ios ? "Tap the Share button in Safari, then “Add to Home Screen” for a full-screen app." : "Install it to launch full-screen from your home screen."}
          </p>
          <div className="flex gap-2">
            {canInstall && (
              <button onClick={install} className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white">
                <Download size={13} /> Install app
              </button>
            )}
            {canFullscreen && !ios && (
              <button onClick={fullscreen} className="flex items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-xs font-semibold text-emerald-800">
                <Maximize size={13} /> Fullscreen
              </button>
            )}
          </div>
        </div>
      )}

      <div className="space-y-2 rounded-3xl border border-slate-100 bg-white p-4 shadow-ios-card">
        <div className="flex items-center justify-between">
          <h5 className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
            <PiggyBank size={14} className="text-emerald-600" /> Bali 2027 Micro-Savings
          </h5>
          <span className="text-xs font-bold text-emerald-700">
            {formatIDR(saved)} / {formatIDR(savingsGoal)}
          </span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-slate-100">
          <div className="h-full bg-emerald-600 transition-all" style={{ width: `${(saved / savingsGoal) * 100}%` }} />
        </div>
        <div className="flex gap-2 pt-1">
          {[50_000, 100_000, 400_000].map((n) => (
            <button
              key={n}
              onClick={() => {
                deposit(n);
                showToast(`Saved ${formatIDR(n)} towards Bali`);
              }}
              className="flex-1 rounded-xl bg-slate-100 py-1.5 text-[11px] font-semibold text-slate-700 active:scale-95"
            >
              + {formatIDR(n)}
            </button>
          ))}
        </div>
      </div>

      <button
        onClick={() => {
          if (confirm("Reset all demo data (trip, expenses, chat)?")) reset();
        }}
        className="flex w-full items-center justify-center gap-1.5 rounded-2xl bg-white py-2.5 text-xs font-semibold text-slate-500 shadow-sm"
      >
        <RotateCcw size={13} /> Reset demo data
      </button>
    </div>
  );
}
