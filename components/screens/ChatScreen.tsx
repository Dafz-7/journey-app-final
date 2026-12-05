"use client";

import { ArrowLeft, RotateCcw, Send, Sparkles } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { formatIDR, plannedTotal } from "@/lib/budget";
import { useApp } from "@/lib/store";
import type { Trip } from "@/lib/types";

/** Minimal renderer: keeps line breaks, turns **bold** into <strong>, and "- " lines into bullets. No HTML injection. */
function RichText({ text }: { text: string }) {
  const inline = (s: string) =>
    s.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
      part.startsWith("**") && part.endsWith("**") && part.length > 4 ? <strong key={i}>{part.slice(2, -2)}</strong> : <span key={i}>{part}</span>
    );
  return (
    <div className="space-y-1">
      {text.split("\n").map((line, i) => {
        if (!line.trim()) return <div key={i} className="h-1.5" />;
        const bullet = line.match(/^\s*[-*•]\s+(.*)$/);
        return bullet ? (
          <div key={i} className="flex gap-1.5 pl-1">
            <span className="text-emerald-600">•</span>
            <span className="flex-1">{inline(bullet[1])}</span>
          </div>
        ) : (
          <p key={i}>{inline(line)}</p>
        );
      })}
    </div>
  );
}

const CHIPS = ["Plan 5 days in Bali for Rp 8 juta", "Keep food under Rp 300K/day", "Add a free-time afternoon on Day 2", "Swap to cheaper stays"];

export function ChatScreen() {
  const { chat, addChat, clearChat, trip, setTrip, setTab, showToast } = useApp();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const taRef = useRef<HTMLTextAreaElement>(null);

  // Auto-grow the prompt box up to ~110px; shrinks back to 1 row when text is cleared after sending.
  useLayoutEffect(() => {
    const el = taRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 110)}px`;
  }, [text]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chat, busy]);

  async function send(msg: string) {
    const message = msg.trim();
    if (!message || busy) return;
    setText("");
    const history = chat.filter((m) => !m.warning);
    addChat({ role: "user", text: message });
    setBusy(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, history, trip }),
      });
      const data: { assistantMessage?: string; trip?: Trip | null; error?: string; overBudget?: boolean } = await res.json();
      if (!res.ok || data.error) {
        addChat({ role: "ai", text: data.error ?? "Something went wrong.", warning: true });
      } else {
        addChat({ role: "ai", text: data.assistantMessage ?? "Done.", warning: data.overBudget });
        if (data.trip) {
          setTrip(data.trip);
          showToast("Trips & Budget updated");
        }
      }
    } catch {
      addChat({ role: "ai", text: "Network error — are you online?", warning: true });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex h-full flex-col px-4 pb-[88px]">
      <div className="mb-2 flex items-center gap-3 border-b border-slate-200/50 pb-3 pt-1">
        <button onClick={() => setTab("home")} className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200/60 bg-white/80 text-slate-700 shadow-sm active:scale-90">
          <ArrowLeft size={16} />
        </button>
        <h2 className="text-base font-bold text-slate-900">AI Itinerary Planner</h2>
        <div className="ml-auto flex items-center gap-2">
          <span className="flex items-center gap-1 rounded-full border border-emerald-200/60 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" /> Gemini
          </span>
          <button
            onClick={() => {
              if (window.confirm("Clear the chat history? Your itinerary and budget stay as they are.")) {
                clearChat();
                showToast("Chat cleared");
              }
            }}
            disabled={busy || chat.length === 0}
            aria-label="Clear chat"
            title="Clear chat"
            className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-200/60 bg-white/80 text-slate-500 shadow-sm active:scale-90 disabled:opacity-40"
          >
            <RotateCcw size={13} />
          </button>
        </div>
      </div>

      <div className="no-scrollbar flex-1 space-y-3 overflow-y-auto pb-2">
        <div className="rounded-3xl border border-slate-200/70 bg-white p-4 shadow-ios-card">
          <div className="mb-1 flex items-center gap-2 text-xs font-bold text-slate-900">
            <Sparkles size={14} /> Hi Rofi! Tell me where you're going.
          </div>
          <p className="text-[11px] leading-relaxed text-slate-600">
            Current plan: <b>{trip.name}</b> — {formatIDR(plannedTotal(trip))} of {formatIDR(trip.budget)}. I'll keep every plan inside your locked budget and update Trips & Budget live.
          </p>
        </div>

        {chat.map((m, i) =>
          m.role === "user" ? (
            <div key={i} className="flex justify-end pl-8">
              <div className="max-w-[90%] whitespace-pre-wrap break-words rounded-3xl rounded-tr-md bg-[#EAECEE] px-4 py-2.5 text-xs font-medium leading-relaxed text-slate-800">{m.text}</div>
            </div>
          ) : (
            <div key={i} className="flex pr-1">
              <div className={`w-full rounded-2xl border p-3.5 text-[12px] leading-relaxed shadow-ios-card ${m.warning ? "border-amber-200 bg-amber-50 text-amber-900" : "border-slate-200/80 bg-white text-slate-700"}`}>
                <RichText text={m.text} />
              </div>
            </div>
          )
        )}
        {busy && (
          <div className="flex pr-4">
            <div className="flex items-center gap-1.5 rounded-2xl border border-slate-200/80 bg-white px-4 py-3 shadow-ios-card">
              {[0, 150, 300].map((d) => (
                <span key={d} className="h-1.5 w-1.5 animate-bounce rounded-full bg-emerald-500" style={{ animationDelay: `${d}ms` }} />
              ))}
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto py-1">
        {CHIPS.map((c) => (
          <button key={c} onClick={() => send(c)} disabled={busy} className="shrink-0 whitespace-nowrap rounded-full border border-slate-200 bg-white/90 px-2.5 py-1 text-[10px] font-semibold text-slate-700 shadow-sm disabled:opacity-50">
            {c}
          </button>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(text);
        }}
        className="relative mt-1 flex items-end"
      >
        <textarea
          ref={taRef}
          rows={1}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              send(text);
            }
          }}
          maxLength={1000}
          placeholder="Ask another question..."
          className="block max-h-[110px] w-full resize-none overflow-y-auto rounded-3xl bg-[#EAECEE] py-2.5 pl-4 pr-11 font-medium leading-snug text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
        <button type="submit" disabled={busy || !text.trim()} className="absolute bottom-1.5 right-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-slate-700 text-white transition-all active:scale-90 disabled:opacity-40">
          <Send size={14} />
        </button>
      </form>
    </div>
  );
}
