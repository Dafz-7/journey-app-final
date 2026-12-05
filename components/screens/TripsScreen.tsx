"use client";

import { Clock, Link2, MapPin, Navigation } from "lucide-react";
import { dayTotal, formatIDR, plannedByCategory, plannedTotal } from "@/lib/budget";
import { useApp } from "@/lib/store";
import { CATEGORIES } from "@/lib/types";

export function TripsScreen() {
  const { trip, activeDay, setActiveDay } = useApp();
  const day = trip.days[Math.min(activeDay, trip.days.length - 1)];
  const idx = trip.days.indexOf(day);
  const cats = plannedByCategory({ ...trip, days: [day] });

  return (
    <div className="no-scrollbar h-full space-y-4 overflow-y-auto px-6 pb-28 pt-2">
      <div>
        <h2 className="text-xl font-bold text-slate-900">{trip.name}</h2>
        <p className="text-xs text-slate-500">
          {trip.destination} • {trip.days.length} days • {formatIDR(plannedTotal(trip))}
        </p>
      </div>

      <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 py-0.5">
        {trip.days.map((_, i) => (
          <button
            key={i}
            onClick={() => setActiveDay(i)}
            className={`shrink-0 rounded-xl px-4 py-1.5 text-xs font-bold transition-all ${i === idx ? "bg-emerald-600 text-white shadow-sm" : "bg-white text-slate-500 shadow-sm"}`}
          >
            Day {i + 1}
          </button>
        ))}
      </div>

      <div className="rounded-2xl border border-slate-100 bg-white p-3.5 shadow-ios-card">
        <div className="mb-1 flex items-center justify-between">
          <span className="text-xs font-bold text-emerald-800">
            Day {idx + 1}: {day.title}
          </span>
          <span className="text-xs font-extrabold text-slate-900">{formatIDR(dayTotal(trip, idx))}</span>
        </div>
        <div className="mt-2 grid grid-cols-4 gap-1.5 text-center text-[10px] font-medium">
          {CATEGORIES.map((c) => (
            <div key={c.key} className={`rounded-lg py-1 ${c.color}`}>
              {c.label.slice(0, 5)}: {cats[c.key] === 0 ? "Free" : cats[c.key] >= 1_000_000 ? (cats[c.key] / 1_000_000).toFixed(1) + "M" : Math.round(cats[c.key] / 1000) + "K"}
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-0">
        {day.stops.map((s, i) => (
          <div key={s.id}>
            <div className="flex items-start gap-3 rounded-2xl border border-slate-100 bg-white p-3 shadow-sm">
              <div className={`mt-0.5 h-9 w-1.5 shrink-0 rounded-full ${CATEGORIES.find((c) => c.key === s.category)?.bar}`} />
              <div className="min-w-0 flex-1">
                {(s.timeSlot || s.neighborhood) && (
                  <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
                    {s.timeSlot && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700">
                        <Clock size={10} className="text-emerald-600" />
                        {s.timeSlot}
                        {s.duration ? ` • ${s.duration}` : ""}
                      </span>
                    )}
                    {s.neighborhood && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-800">
                        <MapPin size={10} />
                        {s.neighborhood}
                      </span>
                    )}
                  </div>
                )}
                <div className="flex items-center justify-between gap-2">
                  <h5 className="text-xs font-bold text-slate-900">{s.title}</h5>
                  <span className="shrink-0 text-xs font-semibold text-slate-700">{s.cost ? formatIDR(s.cost) : "Free"}</span>
                </div>
                <p className="mt-0.5 whitespace-normal break-words text-[11px] leading-relaxed text-slate-500">{s.note}</p>
                <span className="mt-1.5 inline-flex items-center gap-1 rounded-full border border-dashed border-slate-200 bg-slate-50 px-2 py-0.5 text-[9px] font-medium text-slate-400">
                  <Link2 size={9} /> Future affiliate link here
                </span>
              </div>
            </div>
            {i < day.stops.length - 1 && (
              <div className="flex items-center gap-2 py-1.5 pl-6">
                <div className="h-5 w-px bg-slate-200" />
                {s.transitToNext && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-slate-200/80 bg-white/80 px-2.5 py-0.5 text-[10px] font-medium text-slate-500 shadow-sm">
                    <Navigation size={9} className="text-emerald-600" />
                    {s.transitToNext}
                  </span>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
