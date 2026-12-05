"use client";

import { AppShell } from "@/components/AppShell";
import { BudgetScreen } from "@/components/screens/BudgetScreen";
import { ChatScreen } from "@/components/screens/ChatScreen";
import { HomeScreen } from "@/components/screens/HomeScreen";
import { ProfileScreen } from "@/components/screens/ProfileScreen";
import { TripsScreen } from "@/components/screens/TripsScreen";
import { AppProvider, useApp } from "@/lib/store";

function Screens() {
  const { tab, hydrated } = useApp();
  if (!hydrated) return null;
  return (
    <>
      {tab === "home" && <HomeScreen />}
      {tab === "trips" && <TripsScreen />}
      {tab === "chat" && <ChatScreen />}
      {tab === "budget" && <BudgetScreen />}
      {tab === "profile" && <ProfileScreen />}
    </>
  );
}

export default function Page() {
  return (
    <AppProvider>
      <AppShell>
        <Screens />
      </AppShell>
    </AppProvider>
  );
}
