"use client";

import { Plus, Trash2, UserPlus, X } from "lucide-react";
import { useState } from "react";
import { actualByCategory, balances, budgetCap, formatIDR, formatShort, plannedByCategory, plannedTotal, settlements } from "@/lib/budget";
import { useApp } from "@/lib/store";
import { CATEGORIES, type Category } from "@/lib/types";

export function BudgetScreen() {
  const { trip, expenses, members, addExpense, removeExpense, addMember, removeMember, showToast } = useApp();
  const [seg, setSeg] = useState<"overview" | "group">("overview");
  const [form, setForm] = useState<{ label: string; amount: string; category: Category; paidBy: string; split: string[] } | null>(null);
  const [newMember, setNewMember] = useState("");

  const planned = plannedTotal(trip);
  const cap = budgetCap(trip);
  const spent = expenses.reduce((s, e) => s + e.amount, 0);
  const plannedPct = Math.min(100, (planned / trip.budget) * 100);
  const spentPct = (spent / trip.budget) * 100;
  const remaining = trip.budget - spent;
  const overCap = spent > cap;
  const plan = plannedByCategory(trip);
  const actual = actualByCategory(expenses);
  const net = balances(expenses, members);
  const owes = settlements(net);

  const R = 40, C = 2 * Math.PI * R;

  return (
    <div className="no-scrollbar h-full space-y-4 overflow-y-auto px-6 pb-28 pt-2">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Budget Tracker</h2>
          <p className="text-xs text-slate-500">{trip.name}</p>
        </div>
        <span className={`rounded-full border px-2.5 py-1 text-[11px] font-bold ${overCap ? "border-red-200 bg-red-100 text-red-700" : "border-emerald-200 bg-emerald-100 text-emerald-800"}`}>
          {overCap ? "Over 90% cap" : "Within Budget"}
        </span>
      </div>

      <div className="flex gap-1 rounded-2xl bg-slate-200/70 p-1">
        {(["overview", "group"] as const).map((s) => (
          <button key={s} onClick={() => setSeg(s)} className={`flex-1 rounded-xl py-1.5 text-xs font-bold capitalize transition-all ${seg === s ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"}`}>
            {s === "group" ? "Group split" : "Overview"}
          </button>
        ))}
      </div>

      {seg === "overview" ? (
        <>
          <div className="flex flex-col items-center rounded-3xl border border-slate-100 bg-white p-4 shadow-ios-card">
            <div className="relative my-1 flex h-40 w-40 items-center justify-center">
              <svg className="h-full w-full -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r={R} stroke="#f1f5f9" strokeWidth="9" fill="none" />
                <circle cx="50" cy="50" r={R} stroke="#a7f3d0" strokeWidth="9" fill="none" strokeDasharray={C} strokeDashoffset={C * (1 - plannedPct / 100)} strokeLinecap="round" />
                <circle cx="50" cy="50" r={R - 11} stroke="#f1f5f9" strokeWidth="6" fill="none" />
                <circle cx="50" cy="50" r={R - 11} stroke={overCap ? "#dc2626" : "#059669"} strokeWidth="6" fill="none" strokeDasharray={2 * Math.PI * (R - 11)} strokeDashoffset={2 * Math.PI * (R - 11) * (1 - Math.min(1, spentPct / 100))} strokeLinecap="round" className="transition-all duration-700" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-2xl font-black text-slate-900">{Math.round(spentPct)}%</span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">Spent</span>
                <span className="text-[11px] font-medium text-slate-400">{formatShort(spent)}</span>
              </div>
            </div>
            <p className="text-[10px] text-slate-400">Inner ring = actual spend • outer ring = planned ({Math.round(plannedPct)}%)</p>
            <div className="mt-3 grid w-full grid-cols-3 gap-2 border-t border-slate-100 pt-3 text-center">
              <div>
                <div className="text-[10px] font-semibold uppercase text-slate-400">Budget</div>
                <div className="text-xs font-bold text-slate-800">{formatShort(trip.budget)}</div>
              </div>
              <div>
                <div className="text-[10px] font-semibold uppercase text-emerald-600">Planned</div>
                <div className="text-xs font-bold text-emerald-700">{formatShort(planned)}</div>
              </div>
              <div>
                <div className="text-[10px] font-semibold uppercase text-teal-600">Left</div>
                <div className={`text-xs font-bold ${remaining < 0 ? "text-red-600" : "text-teal-700"}`}>{formatShort(remaining)}</div>
              </div>
            </div>
          </div>

          <div className="space-y-3 rounded-3xl border border-slate-100 bg-white p-4 shadow-ios-card">
            <h4 className="text-xs font-bold text-slate-900">By category (actual vs planned)</h4>
            {CATEGORIES.map((c) => {
              const p = plan[c.key], a = actual[c.key];
              const pct = p ? Math.min(100, (a / p) * 100) : a ? 100 : 0;
              return (
                <div key={c.key}>
                  <div className="mb-1 flex justify-between text-[11px]">
                    <span className="font-semibold text-slate-700">{c.label}</span>
                    <span className={a > p ? "font-bold text-red-600" : "text-slate-500"}>
                      {formatShort(a)} / {formatShort(p)}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div className={`h-full ${a > p ? "bg-red-500" : c.bar}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="space-y-2 rounded-3xl border border-slate-100 bg-white p-4 shadow-ios-card">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-900">Expenses</h4>
              <button
                onClick={() => setForm({ label: "", amount: "", category: "food", paidBy: members[0], split: [...members] })}
                className="flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white active:scale-95"
              >
                <Plus size={12} /> Log expense
              </button>
            </div>
            {!expenses.length && <p className="py-2 text-[11px] text-slate-400">Even the "it's only Rp 50K" ones. Log them here to stay honest with your budget.</p>}
            {expenses.map((e) => (
              <div key={e.id} className="flex items-center gap-2 border-t border-slate-50 pt-2 text-xs">
                <div className="flex-1">
                  <div className="font-semibold text-slate-800">{e.label}</div>
                  <div className="text-[10px] text-slate-400">
                    {e.paidBy} paid • split {e.splitAmong.length}
                  </div>
                </div>
                <span className="font-bold text-slate-800">{formatIDR(e.amount)}</span>
                <button onClick={() => removeExpense(e.id)} aria-label="Delete" className="text-slate-300 hover:text-red-500">
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </>
      ) : (
        <>
          <div className="space-y-3 rounded-3xl border border-slate-100 bg-white p-4 shadow-ios-card">
            <h4 className="text-xs font-bold text-slate-900">Travelers</h4>
            <div className="flex flex-wrap gap-1.5">
              {members.map((m) => (
                <span key={m} className="flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-800">
                  {m}
                  {members.length > 1 && (
                    <button onClick={() => removeMember(m)} aria-label={`Remove ${m}`}>
                      <X size={11} />
                    </button>
                  )}
                </span>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                addMember(newMember.trim().slice(0, 20));
                setNewMember("");
              }}
              className="flex gap-2"
            >
              <input value={newMember} onChange={(e) => setNewMember(e.target.value)} placeholder="Add a friend's name" className="flex-1 rounded-xl bg-slate-100 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500" />
              <button className="flex items-center gap-1 rounded-xl bg-emerald-600 px-3 text-xs font-semibold text-white active:scale-95">
                <UserPlus size={13} /> Add
              </button>
            </form>
          </div>

          <div className="space-y-2 rounded-3xl border border-slate-100 bg-white p-4 shadow-ios-card">
            <h4 className="text-xs font-bold text-slate-900">Who owes who</h4>
            {!expenses.length || members.length < 2 ? (
              <p className="text-[11px] text-slate-400">Add friends and log expenses (choose who paid & who shares) to see settlements.</p>
            ) : owes.length === 0 ? (
              <p className="text-[11px] font-semibold text-emerald-700">All settled up 🎉</p>
            ) : (
              owes.map((o, i) => (
                <div key={i} className="flex items-center justify-between rounded-xl bg-amber-50 px-3 py-2 text-xs">
                  <span>
                    <b>{o.from}</b> owes <b>{o.to}</b>
                  </span>
                  <span className="font-bold text-amber-900">{formatIDR(o.amount)}</span>
                </div>
              ))
            )}
            <div className="space-y-1 border-t border-slate-100 pt-2">
              {members.map((m) => (
                <div key={m} className="flex justify-between text-[11px]">
                  <span className="text-slate-600">{m}</span>
                  <span className={`font-semibold ${net[m] > 0 ? "text-emerald-700" : net[m] < 0 ? "text-red-600" : "text-slate-400"}`}>
                    {net[m] > 0 ? "+" : ""}
                    {formatIDR(net[m])}
                  </span>
                </div>
              ))}
            </div>
            <button
              onClick={() => {
                const text = owes.map((o) => `${o.from} → ${o.to}: ${formatIDR(o.amount)}`).join("\n") || "All settled up!";
                navigator.clipboard?.writeText(`Journey – ${trip.name} split\n${text}`).then(() => showToast("Settlement copied — paste into WhatsApp"), () => showToast("Couldn't copy"));
              }}
              className="w-full rounded-xl bg-slate-100 py-2 text-xs font-semibold text-slate-700 active:scale-95"
            >
              Copy summary for WhatsApp
            </button>
          </div>
        </>
      )}

      {form && (
        <div className="absolute inset-0 z-50 flex flex-col justify-end bg-black/40 backdrop-blur-sm">
          <button className="flex-1" aria-label="Close" onClick={() => setForm(null)} />
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const amount = Math.round(Number(form.amount));
              if (!form.label.trim() || !(amount > 0) || !form.split.length) return;
              addExpense({ label: form.label.trim().slice(0, 40), amount, category: form.category, paidBy: form.paidBy, splitAmong: form.split });
              setForm(null);
              showToast("Expense logged");
            }}
            className="space-y-3 rounded-t-[32px] bg-white p-6 pb-[max(env(safe-area-inset-bottom),1.5rem)]"
          >
            <div className="mx-auto h-1 w-10 rounded-full bg-slate-300" />
            <h3 className="text-base font-bold text-slate-900">Log expense</h3>
            <input autoFocus value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} placeholder="What was it? (e.g. Ramen dinner)" className="w-full rounded-xl bg-slate-100 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            <input value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value.replace(/\D/g, "") })} inputMode="numeric" placeholder="Amount in Rp" className="w-full rounded-xl bg-slate-100 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((c) => (
                <button type="button" key={c.key} onClick={() => setForm({ ...form, category: c.key })} className={`rounded-full px-3 py-1 text-[11px] font-semibold ${form.category === c.key ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-600"}`}>
                  {c.label}
                </button>
              ))}
            </div>
            {members.length > 1 && (
              <>
                <label className="block text-[11px] font-semibold text-slate-500">
                  Paid by
                  <select value={form.paidBy} onChange={(e) => setForm({ ...form, paidBy: e.target.value })} className="mt-1 w-full rounded-xl bg-slate-100 px-3 py-2">
                    {members.map((m) => (
                      <option key={m}>{m}</option>
                    ))}
                  </select>
                </label>
                <div>
                  <div className="mb-1 text-[11px] font-semibold text-slate-500">Split between</div>
                  <div className="flex flex-wrap gap-1.5">
                    {members.map((m) => {
                      const on = form.split.includes(m);
                      return (
                        <button type="button" key={m} onClick={() => setForm({ ...form, split: on ? form.split.filter((x) => x !== m) : [...form.split, m] })} className={`rounded-full px-3 py-1 text-[11px] font-semibold ${on ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-400"}`}>
                          {m}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
            <button className="w-full rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white active:scale-95">Save expense</button>
          </form>
        </div>
      )}
    </div>
  );
}
