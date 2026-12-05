"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ChatMsg, Expense, Trip } from "./types";

export type Tab = "home" | "trips" | "chat" | "budget" | "profile";

const uid = () => Math.random().toString(36).slice(2, 10);

export const SEED_TRIP: Trip = {
  name: "Tokyo Explorer",
  destination: "Tokyo, Japan",
  budget: 25_000_000,
  days: [
    {
      title: "Shibuya & Harajuku",
      stops: [
        {
          id: uid(),
          title: "Tokyo Subway 24-hour Ticket",
          category: "transport",
          cost: 150_000,
          timeSlot: "09:00 – 09:30",
          duration: "30m",
          neighborhood: "Shinjuku Station",
          transitToNext: "12 min Ginza Line",
          note: "Unlimited rides on all Tokyo Metro and Toei Subway lines for 24 hours from first use, covering almost every stop in this plan. Buy it at major stations or with your passport at airport counters. Tip: it only pays off on busy sightseeing days with 4+ rides, so skip it on lighter days.",
        },
        {
          id: uid(),
          title: "Tonkatsu Maisen Aoyama",
          category: "food",
          cost: 350_000,
          timeSlot: "11:30 – 12:45",
          duration: "1h 15m",
          neighborhood: "Omotesando",
          transitToNext: "15 min walk via Cat Street",
          note: "A legendary tonkatsu restaurant in a converted bathhouse, renowned for tender Kurobuta black pork cutlets and its house-made sweet-savory sauce. Order the Kurobuta rosukatsu set, which comes with unlimited shredded cabbage and miso soup. Tip: go right at opening or after 2 pm to skip the lunch queue.",
        },
        {
          id: uid(),
          title: "Shibuya Sky & Crossing",
          category: "activity",
          cost: 350_000,
          timeSlot: "16:30 – 18:15",
          duration: "1h 45m",
          neighborhood: "Shibuya",
          transitToNext: "10 min JR Yamanote Line",
          note: "An open-air rooftop observation deck 230 m above Shibuya Crossing, with 360° views that reach Mt. Fuji on clear days. The ticket covers the indoor gallery and the rooftop 'Sky Edge' corner. Tip: book a sunset slot online in advance and head down afterwards to cross the famous scramble at dusk.",
        },
        {
          id: uid(),
          title: "Hotel Gracery Shinjuku",
          category: "stay",
          cost: 1_800_000,
          timeSlot: "20:00 – Night",
          duration: "Overnight",
          neighborhood: "Kabukicho, Shinjuku",
          note: "Famous for the life-sized Godzilla head on its 8th-floor terrace in Kabukicho, and just a 5-minute walk from Shinjuku Station's east exit. Rooms are compact but clean and modern, with great access to JR and metro lines. Tip: request a higher floor for city views and ask to store your bags if you arrive before check-in.",
        },
      ],
    },
    {
      title: "Shinjuku & Tokyo Tower",
      stops: [
        {
          id: uid(),
          title: "Tokyo Tower Main Deck",
          category: "activity",
          cost: 320_000,
          timeSlot: "16:30 – 18:00",
          duration: "1h 30m",
          neighborhood: "Minato, Shiba Park",
          transitToNext: "20 min Oedo Line",
          note: "The iconic 333 m red-and-white tower, with a main deck at 150 m that gives a close-up skyline view and glass floor panels to look straight down. The ticket includes the main deck; the Top Deck is a separate upgrade. Tip: arrive about 30 minutes before sunset to see the city turn from daylight to lights.",
        },
        {
          id: uid(),
          title: "Omoide Yokocho Dinner",
          category: "food",
          cost: 450_000,
          timeSlot: "18:30 – 20:00",
          duration: "1h 30m",
          neighborhood: "Nishi-Shinjuku",
          transitToNext: "6 min walk",
          note: "An atmospheric alley of tiny smoky yakitori and izakaya stalls beside Shinjuku Station, little changed since the post-war era. Try the negima (chicken and leek) skewers, grilled offal if you're adventurous, and a cold highball. Tip: most stalls seat only 6-8 people and may charge a small cover, so go around 6 pm before the crowds.",
        },
        {
          id: uid(),
          title: "Hotel Gracery Shinjuku",
          category: "stay",
          cost: 1_800_000,
          timeSlot: "20:30 – Night",
          duration: "Overnight",
          neighborhood: "Kabukicho, Shinjuku",
          note: "Your second night at the same Godzilla-topped hotel, so there's no packing up and moving bags mid-trip. It sits in the middle of Kabukicho's neon nightlife, with convenience stores and late-night eateries right outside. Tip: leave your luggage at the front desk during the day and explore hands-free.",
        },
      ],
    },
    {
      title: "Asakusa & Ueno",
      stops: [
        {
          id: uid(),
          title: "Senso-ji & Nakamise Street",
          category: "activity",
          cost: 200_000,
          timeSlot: "08:00 – 10:00",
          duration: "2h",
          neighborhood: "Asakusa",
          transitToNext: "8 min Ginza Line to Ueno",
          note: "Tokyo's oldest temple, entered through the giant Kaminarimon lantern gate and a 250 m shopping street selling snacks and souvenirs. Try freshly made ningyo-yaki cakes and melon pan along Nakamise. Tip: entry is free and the grounds are open 24 hours, so visit before 8 am for photos without the tour groups.",
        },
        {
          id: uid(),
          title: "Ueno Park & Tokyo National Museum",
          category: "activity",
          cost: 250_000,
          timeSlot: "10:30 – 13:30",
          duration: "3h",
          neighborhood: "Ueno",
          transitToNext: "7 min walk to Ameyoko",
          note: "A large park holding Japan's biggest collection of art and antiquities, including samurai swords and ancient pottery, plus Toshogu Shrine and Shinobazu Pond. The museum ticket covers the main Honkan gallery's permanent exhibits. Tip: the museum closes on Mondays and stops entry at 4:30 pm, so plan your afternoon around it.",
        },
        {
          id: uid(),
          title: "Conveyor-Belt Sushi in Ueno",
          category: "food",
          cost: 300_000,
          timeSlot: "17:30 – 18:45",
          duration: "1h 15m",
          neighborhood: "Ueno / Ameyoko",
          note: "A casual kaitenzushi spot near Ueno Station, where plates of fresh sushi circle the counter at roughly Rp 15-35K each. Look for salmon, engawa (flounder fin) and tamago, and order fresh pieces from the touch screen. Tip: grab a counter seat before 6 pm and count the plate colors to track your spend.",
        },
      ],
    },
  ],
};

interface State {
  tab: Tab;
  trip: Trip;
  expenses: Expense[];
  members: string[];
  chat: ChatMsg[];
  saved: number;
  savingsGoal: number;
  activeDay: number;
}

const initial: State = {
  tab: "home",
  trip: SEED_TRIP,
  expenses: [],
  members: ["Rofi"],
  chat: [],
  saved: 1_200_000,
  savingsGoal: 5_000_000,
  activeDay: 0,
};

interface Ctx extends State {
  hydrated: boolean;
  setTab: (t: Tab) => void;
  setActiveDay: (i: number) => void;
  setTrip: (t: Trip) => void;
  addChat: (m: ChatMsg) => void;
  clearChat: () => void;
  addExpense: (e: Omit<Expense, "id">) => void;
  removeExpense: (id: string) => void;
  addMember: (n: string) => void;
  removeMember: (n: string) => void;
  deposit: (n: number) => void;
  reset: () => void;
  toast: string | null;
  showToast: (m: string) => void;
}

const AppCtx = createContext<Ctx | null>(null);
const KEY = "journey-state-v1";

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [s, setS] = useState<State>(initial);
  const [hydrated, setHydrated] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setS({ ...initial, ...JSON.parse(raw), tab: "home" });
    } catch {}
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) localStorage.setItem(KEY, JSON.stringify(s));
  }, [s, hydrated]);

  const showToast = useCallback((m: string) => {
    setToast(m);
    setTimeout(() => setToast(null), 2600);
  }, []);

  const value = useMemo<Ctx>(
    () => ({
      ...s,
      hydrated,
      toast,
      showToast,
      setTab: (tab) => setS((p) => ({ ...p, tab })),
      setActiveDay: (activeDay) => setS((p) => ({ ...p, activeDay })),
      setTrip: (trip) => setS((p) => ({ ...p, trip, activeDay: 0 })),
      addChat: (m) => setS((p) => ({ ...p, chat: [...p.chat, m] })),
      clearChat: () => setS((p) => ({ ...p, chat: [] })),
      addExpense: (e) => setS((p) => ({ ...p, expenses: [{ ...e, id: uid() }, ...p.expenses] })),
      removeExpense: (id) => setS((p) => ({ ...p, expenses: p.expenses.filter((x) => x.id !== id) })),
      addMember: (n) =>
        setS((p) => (n && !p.members.includes(n) && p.members.length < 10 ? { ...p, members: [...p.members, n] } : p)),
      removeMember: (n) =>
        setS((p) =>
          p.members.length > 1
            ? {
                ...p,
                members: p.members.filter((m) => m !== n),
                expenses: p.expenses
                  .filter((e) => e.paidBy !== n)
                  .map((e) => ({ ...e, splitAmong: e.splitAmong.filter((m) => m !== n) }))
                  .filter((e) => e.splitAmong.length),
              }
            : p
        ),
      deposit: (n) => setS((p) => ({ ...p, saved: Math.min(p.savingsGoal, p.saved + n) })),
      reset: () => setS({ ...initial, trip: SEED_TRIP }),
    }),
    [s, hydrated, toast, showToast]
  );

  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}

export function useApp() {
  const c = useContext(AppCtx);
  if (!c) throw new Error("useApp outside AppProvider");
  return c;
}
