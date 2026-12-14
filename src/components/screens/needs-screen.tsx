"use client";

import React, { useMemo, useState } from "react";
import { ArrowUpDown, Plus, CheckCircle2 } from "lucide-react";
import { useAppStore } from "@/lib/store";
import { LokalhostLogo } from "@/components/lokalhost-logo";
import { CreateNeedDialog } from "@/components/create-need-dialog";
import {
  FILTER_OPTIONS,
  FilterOption,
  filterNeeds,
  formatDistance,
  getNeedBadge,
} from "@/lib/needs-ui";
import type { NeedItem } from "@/lib/types";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface NeedsScreenProps {
  onOpenChat: (personName: string, rt: string, contextTitle?: string) => void;
}

export function NeedsScreen({ onOpenChat }: NeedsScreenProps) {
  const { needs, offerHelp } = useAppStore();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<FilterOption>("Semua");
  const [sortBy, setSortBy] = useState<"newest" | "nearest">("newest");

  // Create Need Modal State
  const [createOpen, setCreateOpen] = useState(false);

  // Detail Modal State
  const [detailNeed, setDetailNeed] = useState<NeedItem | null>(null);

  const filtered = useMemo(() => {
    const base = filterNeeds(needs, query, category);
    return [...base].sort((a, b) => {
      if (sortBy === "nearest") return a.distanceMeters - b.distanceMeters;
      return b.createdAtTimestamp - a.createdAtTimestamp;
    });
  }, [needs, query, category, sortBy]);

  return (
    <div className="relative flex flex-1 flex-col bg-[#E7F9EE] px-4 pt-6 pb-20">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-[#0D6E48]">Kebutuhan</h1>
        <LokalhostLogo className="h-9 w-9 text-slate-600" />
      </div>

      {/* Search */}
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Cari bantuan, nama atau lokasi"
        className="mt-4 h-12 w-full rounded-full border border-[#22C55E] bg-white px-5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#00B944]/30"
      />

      {/* Category Filter Pills */}
      <div className="mt-3 flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {FILTER_OPTIONS.map((opt) => {
          const active = category === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => setCategory(opt.id)}
              className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-bold shadow-sm transition-colors ${
                active
                  ? "bg-[#0D6E48] text-white"
                  : opt.id === "Lainnya"
                    ? "bg-slate-300/90 text-slate-600 hover:bg-slate-300"
                    : `bg-white ${opt.textColor} hover:bg-emerald-50`
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {/* Count & Sort Row */}
      <div className="mt-4 flex items-center justify-between px-1">
        <p className="text-xs font-medium text-slate-600">
          {filtered.length} kebutuhan terbuka di sekitar Anda
        </p>
        <button
          type="button"
          onClick={() =>
            setSortBy((prev) => (prev === "newest" ? "nearest" : "newest"))
          }
          title={
            sortBy === "newest"
              ? "Urutkan berdasarkan terdekat"
              : "Urutkan berdasarkan terbaru"
          }
          className="flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-slate-600 hover:bg-white/70"
        >
          <span>{sortBy === "newest" ? "Terbaru" : "Terdekat"}</span>
          <ArrowUpDown className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Needs Cards */}
      <div className="mt-3 space-y-3">
        {filtered.map((need) => {
          const badge = getNeedBadge(need);
          return (
            <button
              key={need.id}
              type="button"
              onClick={() => setDetailNeed(need)}
              className="w-full rounded-2xl bg-white p-4 text-left shadow-sm transition-all hover:shadow-md active:scale-[0.99]"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full px-3 py-0.5 text-[11px] font-bold ${badge.className}`}
                  >
                    {badge.label}
                  </span>
                  {need.helpedByMe && (
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-[#0D6E48]">
                      Dibantu
                    </span>
                  )}
                </div>
                <span className="text-xs font-medium text-slate-700">
                  {formatDistance(need.distanceMeters)}
                </span>
              </div>
              <h2 className="mt-2.5 text-[15px] font-bold text-slate-900">
                {need.title}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                {need.requesterName} {need.requesterRt} - {need.createdAtLabel}
              </p>
            </button>
          );
        })}

        {filtered.length === 0 && (
          <div className="rounded-2xl bg-white p-6 text-center text-xs text-slate-500 shadow-sm">
            Belum ada kebutuhan terbuka untuk filter ini.
          </div>
        )}
      </div>

      {/* Floating Action Button (+) */}
      <button
        type="button"
        onClick={() => setCreateOpen(true)}
        aria-label="Buat permintaan kebutuhan"
        className="fixed bottom-20 right-6 z-20 flex h-14 w-14 items-center justify-center rounded-full bg-white text-[#00B944] shadow-lg ring-1 ring-emerald-100 transition-transform hover:scale-105 active:scale-95 md:absolute"
      >
        <Plus className="h-8 w-8" strokeWidth={2.5} />
      </button>

      <CreateNeedDialog open={createOpen} onOpenChange={setCreateOpen} />

      {/* Need Detail Dialog */}
      <Dialog
        open={Boolean(detailNeed)}
        onOpenChange={(open) => !open && setDetailNeed(null)}
      >
        <DialogContent className="max-w-sm rounded-2xl">
          {detailNeed && (
            <>
              <DialogHeader>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded-full px-3 py-0.5 text-[11px] font-bold ${
                      getNeedBadge(detailNeed).className
                    }`}
                  >
                    {getNeedBadge(detailNeed).label}
                  </span>
                  <span className="text-xs text-slate-500">
                    {formatDistance(detailNeed.distanceMeters)} dari kamu
                  </span>
                </div>
                <DialogTitle className="mt-2 text-left text-base">
                  {detailNeed.title}
                </DialogTitle>
                <DialogDescription className="text-left text-xs">
                  {detailNeed.requesterName} · {detailNeed.requesterRt} ·{" "}
                  {detailNeed.createdAtLabel}
                </DialogDescription>
              </DialogHeader>
              <p className="text-xs leading-relaxed text-slate-600">
                {detailNeed.description}
              </p>
              <div className="mt-2 flex items-center gap-2.5">
                <button
                  type="button"
                  disabled={detailNeed.helpedByMe}
                  onClick={() => {
                    offerHelp(detailNeed.id);
                    setDetailNeed({ ...detailNeed, helpedByMe: true });
                  }}
                  className={`flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl text-xs font-bold transition-colors ${
                    detailNeed.helpedByMe
                      ? "bg-emerald-100 text-[#0D6E48]"
                      : "bg-[#0D6E48] text-white hover:bg-[#095436]"
                  }`}
                >
                  {detailNeed.helpedByMe ? (
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Bantuan Ditawarkan</span>
                    </>
                  ) : (
                    <span>Tawarkan bantuan</span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const target = detailNeed;
                    setDetailNeed(null);
                    onOpenChat(
                      target.requesterName,
                      target.requesterRt,
                      target.title
                    );
                  }}
                  className="h-10 rounded-xl border border-[#22C55E] px-4 text-xs font-bold text-[#0D6E48] hover:bg-emerald-50"
                >
                  Chat
                </button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
