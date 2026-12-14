"use client";

import React, { useState } from "react";
import { RefreshCw, Users, Home, User, Megaphone, Calendar } from "lucide-react";
import { useAppStore } from "@/lib/store";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function HomeScreen() {
  const { stats, announcements, refreshStats, user } = useAppStore();
  const [refreshing, setRefreshing] = useState(false);
  const [announcementsOpen, setAnnouncementsOpen] = useState(false);

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      refreshStats();
      setRefreshing(false);
    }, 350);
  };

  const statCards = [
    {
      label: "Total Penduduk",
      value: stats.totalPenduduk,
      unit: "Jiwa",
      gradient: "from-[#6D72F6] to-[#6366F1]",
      icon: Users,
    },
    {
      label: "Kepala Keluarga",
      value: stats.kepalaKeluarga,
      unit: "KK",
      gradient: "from-[#6BB76E] to-[#5AA85D]",
      icon: Home,
    },
    {
      label: "Laki Laki",
      value: stats.lakiLaki,
      unit: "Jiwa",
      gradient: "from-[#9370B3] to-[#8360A3]",
      icon: User,
    },
    {
      label: "Perempuan",
      value: stats.perempuan,
      unit: "Jiwa",
      gradient: "from-[#AD6AA3] to-[#9C5B92]",
      icon: User,
    },
  ];

  const newAnnouncementCount = announcements.filter((a) => a.isNew).length;

  return (
    <div className="flex flex-1 flex-col bg-[#E7F9EE] px-5 pt-6 pb-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-[#0D6E48]">Data penduduk</h1>
          <p className="mt-1 text-xs text-slate-600">
            Informasi umum data kependudukan · {user.desa} {user.rt}
          </p>
        </div>
        <button
          type="button"
          onClick={handleRefresh}
          className="flex items-center gap-2 rounded-xl border border-slate-700/70 bg-white/70 px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-white active:scale-95"
        >
          <span>Refresh</span>
          <RefreshCw
            className={`h-4 w-4 transition-transform ${
              refreshing ? "animate-spin" : ""
            }`}
          />
        </button>
      </div>

      {/* Stat Cards */}
      <div className="mt-5 space-y-3.5">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className={`flex items-center justify-between rounded-2xl bg-gradient-to-r ${card.gradient} px-5 py-4 text-white shadow-sm`}
            >
              <div>
                <p className="text-xs font-medium text-white/90">{card.label}</p>
                <p className="mt-0.5 text-3xl font-bold tracking-tight">
                  {card.value}
                </p>
                <p className="mt-0.5 text-xs font-medium text-white/90">
                  {card.unit}
                </p>
              </div>
              <Icon className="h-11 w-11 text-white/90" strokeWidth={1.6} />
            </div>
          );
        })}
      </div>

      {/* Pengumuman Desa Card */}
      <button
        type="button"
        onClick={() => setAnnouncementsOpen(true)}
        className="mt-5 flex w-full items-center gap-4 rounded-2xl border border-[#22C55E] bg-white px-5 py-4 text-left shadow-sm transition-all hover:shadow-md active:scale-[0.99]"
      >
        <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-[#0D6E48]">
          <Megaphone className="h-6 w-6" strokeWidth={2} />
          {newAnnouncementCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
              {newAnnouncementCount}
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-base font-bold text-[#0D6E48]">Pengumuman desa</p>
          <p className="mt-0.5 text-xs font-medium text-[#0D6E48]/80">
            Lihat informasi dan pengumuman terbaru dari desa
          </p>
        </div>
      </button>

      <p className="mt-3 text-right text-[11px] text-slate-500">
        Terakhir diperbarui: {stats.lastUpdated}
      </p>

      {/* Announcements Modal */}
      <Dialog open={announcementsOpen} onOpenChange={setAnnouncementsOpen}>
        <DialogContent className="max-h-[80vh] max-w-sm overflow-y-auto rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-[#0D6E48]">
              Pengumuman Desa {user.desa}
            </DialogTitle>
            <DialogDescription>
              Informasi resmi dari perangkat desa dan pengurus {user.rt}.
            </DialogDescription>
          </DialogHeader>
          <div className="mt-2 space-y-3">
            {announcements.map((ann) => (
              <div
                key={ann.id}
                className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-[#0D6E48] px-2.5 py-0.5 text-[10px] font-semibold text-white">
                    {ann.category}
                  </span>
                  <span className="flex items-center gap-1 text-[11px] text-slate-500">
                    <Calendar className="h-3 w-3" />
                    {ann.date}
                  </span>
                </div>
                <h3 className="mt-2 text-sm font-bold text-slate-900">
                  {ann.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {ann.content}
                </p>
                <p className="mt-2 text-[11px] font-semibold text-[#0D6E48]">
                  — {ann.author}
                </p>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
