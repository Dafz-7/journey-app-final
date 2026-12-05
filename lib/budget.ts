import type { Category, Expense, Trip } from "./types";

/** Budget-lock rule from the planning paper: plans may use at most 90%, 10% stays as emergency buffer. */
export const BUDGET_CAP_RATIO = 0.9;

export const formatIDR = (n: number) => "Rp " + Math.round(n).toLocaleString("id-ID");

export const formatShort = (n: number) =>
  n >= 1_000_000 ? `Rp ${(n / 1_000_000).toFixed(n % 1_000_000 === 0 ? 0 : 1)}M` : n >= 1000 ? `Rp ${Math.round(n / 1000)}K` : `Rp ${n}`;

export const plannedTotal = (trip: Trip) => trip.days.reduce((s, d) => s + d.stops.reduce((a, x) => a + x.cost, 0), 0);

export const dayTotal = (trip: Trip, i: number) => (trip.days[i]?.stops ?? []).reduce((a, x) => a + x.cost, 0);

export const plannedByCategory = (trip: Trip): Record<Category, number> => {
  const out: Record<Category, number> = { stay: 0, food: 0, activity: 0, transport: 0 };
  trip.days.forEach((d) => d.stops.forEach((s) => (out[s.category] += s.cost)));
  return out;
};

export const actualByCategory = (expenses: Expense[]): Record<Category, number> => {
  const out: Record<Category, number> = { stay: 0, food: 0, activity: 0, transport: 0 };
  expenses.forEach((e) => (out[e.category] += e.amount));
  return out;
};

export const budgetCap = (trip: Trip) => trip.budget * BUDGET_CAP_RATIO;

/** Net balance per member: positive = is owed money, negative = owes money. */
export function balances(expenses: Expense[], members: string[]): Record<string, number> {
  const net: Record<string, number> = Object.fromEntries(members.map((m) => [m, 0]));
  for (const e of expenses) {
    const group = e.splitAmong.filter((m) => m in net);
    if (!group.length || !(e.paidBy in net)) continue;
    const share = e.amount / group.length;
    net[e.paidBy] += e.amount;
    group.forEach((m) => (net[m] -= share));
  }
  return net;
}

/** Greedy minimal-transfer settlement. */
export function settlements(net: Record<string, number>): { from: string; to: string; amount: number }[] {
  const debtors = Object.entries(net).filter(([, v]) => v < -1).map(([k, v]) => ({ k, v: -v })).sort((a, b) => b.v - a.v);
  const creditors = Object.entries(net).filter(([, v]) => v > 1).map(([k, v]) => ({ k, v })).sort((a, b) => b.v - a.v);
  const out: { from: string; to: string; amount: number }[] = [];
  let i = 0, j = 0;
  while (i < debtors.length && j < creditors.length) {
    const amt = Math.min(debtors[i].v, creditors[j].v);
    out.push({ from: debtors[i].k, to: creditors[j].k, amount: Math.round(amt) });
    debtors[i].v -= amt;
    creditors[j].v -= amt;
    if (debtors[i].v < 1) i++;
    if (creditors[j].v < 1) j++;
  }
  return out;
}
