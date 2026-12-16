"use client";
import { useEffect, useRef, useState } from "react";
import { MessageCircle, X, Send, Bot, Loader2 } from "lucide-react";
import { post } from "@/lib/api";

interface Msg { role: "user" | "ai"; text: string; error?: boolean; }
export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([{ role: "ai", text: "Hi! I'm Eco, your waste & recycling assistant. Ask me about waste categories, recycling, or how to request a pickup." }]);
  const [text, setText] = useState(""); const [busy, setBusy] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs, busy, open]);

  const send = async () => {
    const q = text.trim(); if (!q || busy) return;
    setText(""); setMsgs((m) => [...m, { role: "user", text: q }]); setBusy(true);
    try {
      const history = msgs.map((m) => ({ role: m.role === "ai" ? "assistant" : "user", content: m.text }));
      const data: any = await post("/api/ai/chat", { message: q, history }, false);
      const reply = data?.reply || data?.data?.reply || data?.message || data?.data?.message || data?.response;
      if (!reply) throw new Error("Empty AI response");
      setMsgs((m) => [...m, { role: "ai", text: String(reply) }]);
    } catch (e: any) {
      setMsgs((m) => [...m, { role: "ai", error: true, text: e?.message || "Sorry, the assistant is unavailable right now. Please try again." }]);
    } finally { setBusy(false); }
  };
  return (<>
    <button onClick={() => setOpen(!open)} aria-label="AI waste assistant"
      className="fixed bottom-5 right-5 z-[60] flex h-14 w-14 items-center justify-center rounded-full bg-eco-600 text-white shadow-lg hover:bg-eco-700">
      {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}</button>
    {open && <div className="fixed bottom-24 right-4 z-[60] flex h-[min(520px,70vh)] w-[min(380px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-eco-100 bg-white shadow-2xl sm:right-5">
      <div className="flex items-center gap-3 bg-eco-700 px-4 py-3 text-white"><Bot className="h-6 w-6" />
        <div><p className="font-bold leading-tight">Eco Assistant</p><p className="text-xs text-eco-100">Waste &amp; recycling help</p></div></div>
      <div className="flex-1 space-y-3 overflow-y-auto bg-eco-50/60 p-4">
        {msgs.map((m, i) => <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
          <div className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-sm ${m.role === "user" ? "bg-eco-600 text-white" : m.error ? "border border-red-200 bg-red-50 text-red-700" : "bg-white text-gray-800 shadow-sm"}`}>{m.text}</div></div>)}
        {busy && <div className="flex items-center gap-2 text-sm text-gray-500"><Loader2 className="h-4 w-4 animate-spin" /> Eco is typing…</div>}
        <div ref={endRef} /></div>
      <div className="flex gap-2 border-t p-3">
        <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder="Ask about recycling…" className="flex-1 rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-eco-500" />
        <button onClick={send} disabled={busy || !text.trim()} aria-label="Send" className="rounded-lg bg-eco-600 px-3.5 text-white hover:bg-eco-700 disabled:opacity-50"><Send className="h-4 w-4" /></button>
      </div></div>}
  </>);
}
