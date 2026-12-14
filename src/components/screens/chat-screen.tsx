"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  Check,
  MessageSquarePlus,
  Paperclip,
  SendHorizontal,
  User,
} from "lucide-react";
import { useAppStore } from "@/lib/store";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const COMMUNITY_CONTACTS = [
  { name: "Pak Budi", rt: "RT 03 · Ketua RT" },
  { name: "Sumiyatu", rt: "RT 03" },
  { name: "Andi", rt: "RT 03" },
  { name: "Bu Ratna", rt: "RT 02" },
  { name: "Mas Dimas", rt: "RT 03" },
  { name: "Handayani", rt: "RT 01" },
];

interface ChatScreenProps {
  activeConversationId: string | null;
  onSelectConversation: (id: string | null) => void;
}

export function ChatScreen({
  activeConversationId,
  onSelectConversation,
}: ChatScreenProps) {
  const {
    conversations,
    messages,
    sendMessage,
    markConversationRead,
    openOrCreatePrivateChat,
  } = useAppStore();
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState("");
  const [newChatOpen, setNewChatOpen] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const activeConv = useMemo(
    () => conversations.find((c) => c.id === activeConversationId) ?? null,
    [conversations, activeConversationId]
  );

  const activeMessages = useMemo(
    () =>
      messages.filter((m) => m.conversationId === activeConversationId),
    [messages, activeConversationId]
  );

  useEffect(() => {
    if (activeConversationId) {
      markConversationRead(activeConversationId);
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [activeConversationId, activeMessages.length, markConversationRead]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeConversationId || !draft.trim()) return;
    sendMessage(activeConversationId, draft);
    setDraft("");
  };

  // Chatroom View
  if (activeConv) {
    return (
      <div className="flex flex-1 flex-col bg-[#E7F9EE]">
        {/* Sage Green Header */}
        <header className="flex items-center gap-3 bg-[#7CB678] px-4 py-3.5 text-white shadow-sm">
          <button
            type="button"
            onClick={() => onSelectConversation(null)}
            aria-label="Kembali ke daftar chat"
            className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-white/15"
          >
            <ArrowLeft className="h-5 w-5 text-[#0F5132]" />
          </button>
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-100/80 text-[#0F5132]">
            <User className="h-6 w-6" strokeWidth={1.8} />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-base font-bold text-[#0F5132]">
              {activeConv.name}
            </h1>
            <p className="truncate font-mono text-xs text-white/95">
              {activeConv.subtitle}
            </p>
          </div>
        </header>

        {/* Messages Feed */}
        <div className="flex-1 space-y-4 overflow-y-auto px-4 py-5">
          {activeMessages.map((msg) =>
            msg.isMe ? (
              <div key={msg.id} className="flex flex-col items-end">
                <div className="max-w-[78%] rounded-2xl bg-[#157347] px-4 py-3 text-sm leading-relaxed text-white shadow-sm">
                  {msg.text}
                </div>
                <div className="mt-1 flex items-center gap-1 pr-1 text-[11px] text-slate-500">
                  <span>{msg.time}</span>
                  <Check className="h-3.5 w-3.5 text-[#00B944]" strokeWidth={2.5} />
                </div>
              </div>
            ) : (
              <div key={msg.id} className="flex items-start gap-2.5">
                <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-200/80 text-[#0D6E48]">
                  <User className="h-4 w-4" />
                </div>
                <div className="flex max-w-[78%] flex-col items-start">
                  <span className="mb-1 font-mono text-xs font-bold text-slate-800">
                    {msg.senderName}
                  </span>
                  <div className="rounded-2xl bg-white px-4 py-3 font-mono text-[13px] leading-relaxed text-slate-800 shadow-sm">
                    {msg.text}
                  </div>
                  <div className="mt-1 flex w-full items-center justify-end gap-1 pr-1 text-[11px] text-slate-500">
                    <Check className="h-3.5 w-3.5 text-[#00B944]" strokeWidth={2.5} />
                    <span>{msg.time}</span>
                  </div>
                </div>
              </div>
            )
          )}
          <div ref={bottomRef} />
        </div>

        {/* Message Input Bar */}
        <form onSubmit={handleSend} className="px-4 pb-3 pt-1">
          <div className="flex h-12 items-center gap-2 rounded-full bg-white px-4 shadow-sm ring-1 ring-emerald-100">
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Ketik pesan..."
              className="flex-1 bg-transparent font-mono text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none"
            />
            <button
              type="button"
              aria-label="Lampirkan"
              className="p-1 text-slate-500 hover:text-slate-700"
            >
              <Paperclip className="h-5 w-5" />
            </button>
            <button
              type="submit"
              aria-label="Kirim pesan"
              className="p-1 text-[#0D6E48] hover:text-[#095436]"
            >
              <SendHorizontal className="h-5 w-5" />
            </button>
          </div>
        </form>
      </div>
    );
  }

  // Conversation List View
  const q = query.trim().toLowerCase();
  const filteredConvs = conversations.filter(
    (c) =>
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.lastMessage.toLowerCase().includes(q)
  );
  const groupConvs = filteredConvs.filter((c) => c.type === "group");
  const privateConvs = filteredConvs.filter((c) => c.type === "private");

  return (
    <div className="flex flex-1 flex-col bg-[#E7F9EE] px-4 pt-6 pb-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-[#0F5132]">Chat</h1>
        <button
          type="button"
          onClick={() => setNewChatOpen(true)}
          className="flex items-center gap-1.5 rounded-xl border border-[#22C55E] bg-white px-3 py-1.5 text-xs font-bold text-[#0D6E48] shadow-sm hover:bg-emerald-50"
        >
          <MessageSquarePlus className="h-4 w-4" />
          <span>Chat Baru</span>
        </button>
      </div>

      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Cari percakapan"
        className="mt-4 h-12 w-full rounded-full border border-[#22C55E] bg-white px-5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#00B944]/30"
      />

      {groupConvs.length > 0 && (
        <section className="mt-5">
          <h2 className="mb-2.5 text-xs font-bold text-[#0F5132]">Grup</h2>
          <div className="space-y-2.5">
            {groupConvs.map((conv) => (
              <button
                key={conv.id}
                type="button"
                onClick={() => onSelectConversation(conv.id)}
                className="flex w-full items-center gap-3.5 rounded-2xl bg-white p-3.5 text-left shadow-sm transition-all hover:shadow-md active:scale-[0.99]"
              >
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${conv.avatarColor} text-base font-bold text-white`}
                >
                  {conv.initials}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-bold text-[#0F5132]">
                      {conv.name}
                    </span>
                    <span className="shrink-0 text-[11px] text-slate-500">
                      {conv.lastTime}
                    </span>
                  </div>
                  <p className="truncate text-xs font-medium text-[#0D6E48]">
                    {conv.subtitle}
                  </p>
                  <div className="mt-1 flex items-center justify-between gap-2">
                    <p className="truncate text-xs text-slate-700">
                      {conv.lastMessage}
                    </p>
                    {conv.unreadCount > 0 && (
                      <span className="flex h-5 min-w-6 shrink-0 items-center justify-center rounded-full bg-[#0D6E48] px-1.5 text-[11px] font-bold text-white">
                        {conv.unreadCount}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {privateConvs.length > 0 && (
        <section className="mt-5">
          <h2 className="mb-2.5 text-xs font-bold text-[#0F5132]">
            Pesan pribadi
          </h2>
          <div className="space-y-2.5">
            {privateConvs.map((conv) => (
              <button
                key={conv.id}
                type="button"
                onClick={() => onSelectConversation(conv.id)}
                className="flex w-full items-center gap-3.5 rounded-2xl bg-white p-3.5 text-left shadow-sm transition-all hover:shadow-md active:scale-[0.99]"
              >
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${conv.avatarColor} text-base font-bold text-white`}
                >
                  {conv.initials}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-bold text-[#0F5132]">
                      {conv.name}
                    </span>
                    <span className="shrink-0 text-[11px] text-slate-500">
                      {conv.lastTime}
                    </span>
                  </div>
                  <p className="truncate text-xs font-medium text-[#0D6E48]">
                    {conv.subtitle}
                  </p>
                  <p className="mt-1 truncate text-xs text-slate-700">
                    {conv.lastMessage}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      <Dialog open={newChatOpen} onOpenChange={setNewChatOpen}>
        <DialogContent className="max-w-sm rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-[#0D6E48]">Mulai Pesan Pribadi</DialogTitle>
            <DialogDescription>
              Pilih warga untuk mengirim pesan langsung (DM).
            </DialogDescription>
          </DialogHeader>
          <div className="mt-2 space-y-2">
            {COMMUNITY_CONTACTS.map((contact) => (
              <button
                key={contact.name}
                type="button"
                onClick={() => {
                  const convId = openOrCreatePrivateChat(
                    contact.name,
                    contact.rt
                  );
                  setNewChatOpen(false);
                  onSelectConversation(convId);
                }}
                className="flex w-full items-center gap-3 rounded-xl border border-emerald-100 bg-emerald-50/30 p-3 text-left transition-colors hover:bg-emerald-50"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0D6E48] text-sm font-bold text-white">
                  {contact.name[0]}
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    {contact.name}
                  </p>
                  <p className="text-xs text-slate-500">{contact.rt}</p>
                </div>
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
