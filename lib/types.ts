export type Category = "stay" | "food" | "activity" | "transport";

export interface Stop {
  id: string;
  title: string;
  category: Category;
  cost: number; // IDR
  note: string;
  timeSlot?: string;
  duration?: string;
  neighborhood?: string;
  transitToNext?: string;
}

export interface Day {
  title: string;
  stops: Stop[];
}

export interface Trip {
  name: string;
  destination: string;
  budget: number; // IDR, locked total
  days: Day[];
}

export interface Expense {
  id: string;
  label: string;
  category: Category;
  amount: number;
  paidBy: string;
  splitAmong: string[];
}

export interface ChatMsg {
  role: "user" | "ai";
  text: string;
  warning?: boolean;
}

export const CATEGORIES: { key: Category; label: string; color: string; bar: string }[] = [
  { key: "stay", label: "Stay", color: "bg-emerald-50 text-emerald-800", bar: "bg-emerald-500" },
  { key: "food", label: "Food", color: "bg-amber-50 text-amber-800", bar: "bg-amber-400" },
  { key: "activity", label: "Activities", color: "bg-sky-50 text-sky-800", bar: "bg-sky-500" },
  { key: "transport", label: "Transport", color: "bg-purple-50 text-purple-800", bar: "bg-purple-500" },
];
