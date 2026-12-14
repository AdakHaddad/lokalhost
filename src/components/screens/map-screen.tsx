"use client";

import React, { useMemo, useState } from "react";
import { MapPin, CheckCircle2, Plus } from "lucide-react";
import { useAppStore } from "@/lib/store";
import { CreateNeedDialog } from "@/components/create-need-dialog";
import {
  FILTER_OPTIONS,
  FilterOption,
  filterNeeds,
  formatDistance,
  getNeedBadge,
} from "@/lib/needs-ui";

interface MapScreenProps {
  onOpenChat: (personName: string, rt: string, contextTitle?: string) => void;
}

export function MapScreen({ onOpenChat }: MapScreenProps) {
  const { needs, offerHelp } = useAppStore();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<FilterOption>("Semua");
  const [selectedId, setSelectedId] = useState<string | null>(
    needs[0]?.id ?? null
  );
  const [createOpen, setCreateOpen] = useState(false);

  const filtered = useMemo(
    () => filterNeeds(needs, query, category),
    [needs, query, category]
  );

  const selectedNeed = useMemo(() => {
    if (!filtered.length) return null;
    return filtered.find((n) => n.id === selectedId) ?? filtered[0];
  }, [filtered, selectedId]);

  const badge = selectedNeed ? getNeedBadge(selectedNeed) : null;

  return (
    <div className="relative flex flex-1 flex-col overflow-hidden bg-[#DCF2E1]">
      {/* Stylized Offline Village Map Background */}
      <svg
        viewBox="0 0 400 720"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <rect width="400" height="720" fill="#E3F2E6" />
        {/* Green park / fields */}
        <polygon points="105,150 230,130 220,245 95,250" fill="#CAE6D0" />
        <polygon points="240,290 365,270 380,410 255,420" fill="#CBE7D1" />
        <polygon points="20,420 120,400 135,510 30,520" fill="#D2EAD6" />
        {/* Building footprints */}
        <rect x="195" y="305" width="46" height="44" rx="4" fill="#EFE4D6" />
        <rect x="255" y="210" width="38" height="28" rx="4" fill="#EFE4D6" />
        <rect x="92" y="295" width="36" height="32" rx="4" fill="#EFE4D6" />
        <rect x="155" y="425" width="48" height="30" rx="4" fill="#EFE4D6" />
        {/* Roads */}
        <path
          d="M 140 0 L 175 720"
          stroke="#FFFFFF"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d="M 380 80 L 40 370"
          stroke="#FFFFFF"
          strokeWidth="14"
          strokeLinecap="round"
        />
        <path
          d="M 0 180 L 400 260"
          stroke="#FFFFFF"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <path
          d="M 40 370 L 360 540"
          stroke="#FFFFFF"
          strokeWidth="9"
          strokeLinecap="round"
        />
        <path
          d="M 270 0 L 245 480 L 295 720"
          stroke="#FFFFFF"
          strokeWidth="8"
          strokeLinecap="round"
        />
        <path
          d="M 55 0 L 15 380 L 70 720"
          stroke="#FFFFFF"
          strokeWidth="8"
          strokeLinecap="round"
        />
      </svg>

      {/* Top Search & Filter Overlay */}
      <div className="relative z-10 px-4 pt-5">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari bantuan, nama atau lokasi"
          className="h-12 w-full rounded-full border border-[#22C55E] bg-white px-5 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#00B944]/30"
        />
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
      </div>

      {/* Interactive Pins Layer */}
      <div className="relative z-10 flex-1">
        {/* Current User Location Blue Dot */}
        <div
          className="absolute -translate-x-1/2 -translate-y-1/2"
          style={{ left: "43%", top: "48%" }}
          title="Lokasi Anda (Ngijon RT 03)"
        >
          <span className="absolute -inset-3 animate-ping rounded-full bg-blue-500/25" />
          <span className="relative flex h-6 w-6 items-center justify-center rounded-full bg-blue-500/25">
            <span className="h-3.5 w-3.5 rounded-full border-2 border-white bg-blue-600 shadow" />
          </span>
        </div>

        {/* Need Pins */}
        {filtered.map((need) => {
          const isSelected = selectedNeed?.id === need.id;
          return (
            <button
              key={need.id}
              type="button"
              onClick={() => setSelectedId(need.id)}
              style={{ left: `${need.mapX}%`, top: `${need.mapY}%` }}
              className={`absolute -translate-x-1/2 -translate-y-full transition-transform ${
                isSelected ? "z-20 scale-110" : "z-10 opacity-85 hover:scale-105"
              }`}
            >
              {isSelected && (
                <div className="mb-1.5 flex items-center gap-1.5 whitespace-nowrap rounded-full bg-white px-3 py-1 text-xs font-bold text-slate-900 shadow-md">
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${
                      need.urgency === "Mendesak"
                        ? "bg-red-600"
                        : "bg-emerald-600"
                    }`}
                  />
                  <span>{need.title}</span>
                </div>
              )}
              <div className="flex flex-col items-center">
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-full shadow-md ${
                    need.urgency === "Mendesak"
                      ? "bg-[#15803D] ring-2 ring-white"
                      : "bg-[#2E44B8] ring-2 ring-white"
                  }`}
                >
                  <MapPin className="h-5 w-5 text-white" />
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Floating Add Pin Button */}
      <button
        type="button"
        onClick={() => setCreateOpen(true)}
        aria-label="Tambah pin kebutuhan di peta"
        className="absolute right-4 bottom-48 z-20 flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#00B944] shadow-lg ring-1 ring-emerald-100 transition-transform hover:scale-105 active:scale-95"
      >
        <Plus className="h-6 w-6" strokeWidth={2.5} />
      </button>

      {/* Bottom Selected Need Card */}
      <div className="relative z-20 px-4 pb-4">
        {selectedNeed && badge ? (
          <div className="rounded-3xl bg-white p-4 shadow-lg">
            <div className="flex items-center justify-between gap-2">
              <span
                className={`rounded-full px-3 py-0.5 text-[11px] font-bold ${badge.className}`}
              >
                {badge.label}
              </span>
              <span className="text-xs font-medium text-slate-600">
                {formatDistance(selectedNeed.distanceMeters)} dari kamu
              </span>
            </div>

            <h2 className="mt-2.5 text-base font-bold text-slate-900">
              {selectedNeed.title}
            </h2>
            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600">
              {selectedNeed.description}
            </p>

            <div className="mt-3.5 flex items-center gap-2.5">
              <button
                type="button"
                disabled={selectedNeed.helpedByMe}
                onClick={() => offerHelp(selectedNeed.id)}
                className={`flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl text-sm font-bold transition-colors ${
                  selectedNeed.helpedByMe
                    ? "bg-emerald-100 text-[#0D6E48]"
                    : "bg-[#0D6E48] text-white hover:bg-[#095436]"
                }`}
              >
                {selectedNeed.helpedByMe ? (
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
                onClick={() =>
                  onOpenChat(
                    selectedNeed.requesterName,
                    selectedNeed.requesterRt,
                    selectedNeed.title
                  )
                }
                className="h-10 rounded-xl border border-[#22C55E] bg-white px-5 text-sm font-bold text-[#0D6E48] transition-colors hover:bg-emerald-50"
              >
                Chat
              </button>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl bg-white p-4 text-center text-xs font-medium text-slate-600 shadow">
            Tidak ada kebutuhan yang cocok dengan filter saat ini.
          </div>
        )}
      </div>

      <CreateNeedDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onCreated={(id) => setSelectedId(id)}
      />
    </div>
  );
}
