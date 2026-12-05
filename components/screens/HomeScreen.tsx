"use client";

import { ChevronRight, Compass, FileText, ShieldCheck, Sparkles, Wallet } from "lucide-react";
import { budgetCap, formatIDR, formatShort, plannedTotal } from "@/lib/budget";
import { useApp } from "@/lib/store";

export function HomeScreen() {
  const { trip, setTab, expenses } = useApp();
  const planned = plannedTotal(trip);
  const pct = Math.round((planned / trip.budget) * 100);
  const spent = expenses.reduce((s, e) => s + e.amount, 0);

  return (
    <div className="no-scrollbar h-full overflow-y-auto pb-28">
      <div className="misty px-6 pb-2 pt-4">
        <div className="mb-4 flex items-center justify-between">
          <span className="text-xl font-bold tracking-tight text-slate-800">✈ journey</span>
          <button onClick={() => setTab("profile")} className="spring-tap flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-tr from-emerald-600 to-teal-400 text-xs font-bold text-white">
            R
          </button>
        </div>
        <h2 className="mb-5 text-[26px] font-bold leading-[1.2] tracking-tight text-slate-900">
          Where to next,
          <br />
          Rofi?
        </h2>
        <button onClick={() => setTab("chat")} className="liquid-glass spring-tap mb-4 flex w-full items-center gap-3 rounded-2xl px-4 py-3 shadow-ios-card">
          <span className="text-[13px] text-slate-400">Ask Journey to plan your trip...</span>
          <Sparkles size={14} className="ml-auto text-emerald-600" />
        </button>
      </div>

      <div className="space-y-6 px-6">
        <section>
          <h3 className="mb-2.5 text-sm font-bold text-slate-900">Current Trip</h3>
          <button onClick={() => setTab("trips")} className="spring-tap w-full rounded-3xl border border-slate-100 bg-white p-2.5 text-left shadow-ios-card">
            <div className="relative h-[100px] overflow-hidden rounded-2xl bg-gradient-to-br from-amber-200 via-orange-400 to-stone-700">
              <div className="absolute left-2.5 top-2.5 rounded-full bg-black/40 px-2 py-0.5 text-[10px] font-medium text-white">
                {trip.days.length} Days • AI planned
              </div>
              <div className="absolute inset-x-2.5 bottom-2 rounded-lg bg-black/50 px-2.5 py-1 text-[10px] text-white/90">
                <div className="mb-1 flex justify-between">
                  <span>
                    {formatShort(planned)} / {formatShort(trip.budget)}
                  </span>
                  <span className="font-semibold text-emerald-300">{pct}% allocated</span>
                </div>
                <div className="h-1 overflow-hidden rounded-full bg-white/20">
                  <div className="h-full bg-emerald-400" style={{ width: `${Math.min(100, pct)}%` }} />
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between px-2 pb-1 pt-2.5">
              <div>
                <h4 className="text-sm font-bold text-slate-900">{trip.name}</h4>
                <p className="text-[11px] font-medium text-slate-500">{trip.destination}</p>
              </div>
              <ChevronRight size={16} className="text-slate-400" />
            </div>
          </button>
        </section>

        <section>
          <h3 className="mb-2.5 text-sm font-bold text-slate-900">Quick Actions</h3>
          <div className="grid grid-cols-3 gap-2.5">
            {[
              { label: "Track Budget", Icon: Wallet, tab: "budget" as const },
              { label: "View Itinerary", Icon: FileText, tab: "trips" as const },
              { label: "AI Co-Pilot", Icon: Compass, tab: "chat" as const },
            ].map(({ label, Icon, tab }) => (
              <button key={label} onClick={() => setTab(tab)} className="spring-tap flex flex-col items-center gap-2 rounded-2xl border border-slate-100 bg-white p-3 shadow-ios-card">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                  <Icon size={20} />
                </div>
                <span className="text-center text-[11px] font-semibold leading-tight text-slate-700">{label}</span>
              </button>
            ))}
          </div>
        </section>

        <div className="flex items-start gap-3 rounded-2xl border border-emerald-100/70 bg-gradient-to-r from-emerald-50 to-teal-50/80 p-3.5">
          <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-600/10 text-emerald-700">
            <ShieldCheck size={16} />
          </div>
          <div>
            <h5 className="text-xs font-bold text-emerald-950">Budget Lock active</h5>
            <p className="mt-0.5 text-[11px] leading-snug text-emerald-800/80">
              Plans are capped at 90% of your budget ({formatIDR(budgetCap(trip))}). The remaining {formatIDR(trip.budget * 0.1)} is your emergency fund.
              {spent > 0 && <> You've logged {formatIDR(spent)} so far.</>}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
