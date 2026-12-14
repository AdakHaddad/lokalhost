"use client";

import React from "react";
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  MapPin,
  MessageCircle,
  MessageSquareText,
  Puzzle,
  ShieldCheck,
  Users,
} from "lucide-react";
import { LokalhostLogo } from "@/components/lokalhost-logo";

interface LandingScreenProps {
  onOpenAuth: () => void;
  onQuickDemo: () => void;
}

const FEATURES = [
  {
    icon: Users,
    title: "Data Penduduk & Pengumuman",
    desc: "Ringkasan statistik warga RT/RW/Desa dan papan pengumuman resmi yang selalu sinkron.",
  },
  {
    icon: MapPin,
    title: "Peta & Permintaan Bantuan",
    desc: "Tandai titik kebutuhan di peta desa—mulai dari antar ke puskesmas hingga pinjam alat—dan bantu tetangga terdekat.",
  },
  {
    icon: MessageSquareText,
    title: "Forum Diskusi & Polling",
    desc: "Ruang diskusi warga layaknya forum komunitas dengan foto, komentar berulir, dan voting musyawarah.",
  },
  {
    icon: MessageCircle,
    title: "Grup Warga & DM Cepat",
    desc: "Koordinasi langsung lewat grup komunikasi desa atau pesan pribadi dari postingan dan peta.",
  },
];

const STEPS = [
  {
    num: "01",
    title: "Daftar Unit RT / Desa",
    desc: "Masuk sebagai warga atau pengurus RT/Desa dengan isolasi data per wilayah.",
  },
  {
    num: "02",
    title: "Bagikan Info & Kebutuhan",
    desc: "Buat permintaan bantuan di peta, posting diskusi UMKM, atau buka polling kegiatan.",
  },
  {
    num: "03",
    title: "Gotong Royong Real-Time",
    desc: "Warga sekitar menerima info, menawarkan bantuan, dan berkoordinasi lewat DM.",
  },
];

export function LandingScreen({
  onOpenAuth,
  onQuickDemo,
}: LandingScreenProps) {
  return (
    <div className="min-h-screen w-full bg-[#E7F9EE] text-slate-900">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-emerald-200/70 bg-[#E7F9EE]/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <LokalhostLogo className="h-8 w-8 text-[#0D6E48]" />
            <span className="text-lg font-extrabold tracking-tight text-[#0D6E48]">
              Lokalhost
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onOpenAuth}
              className="rounded-xl px-4 py-2 text-xs font-bold text-[#0D6E48] hover:bg-white/70"
            >
              Masuk
            </button>
            <button
              type="button"
              onClick={onQuickDemo}
              className="rounded-xl bg-[#00B944] px-4 py-2 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#00A23B]"
            >
              Coba Demo
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="mx-auto max-w-5xl px-5 pt-14 pb-16 text-center md:pt-20 md:pb-20">
        <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white px-3.5 py-1.5 text-xs font-bold text-[#0D6E48] shadow-sm">
          <ShieldCheck className="h-4 w-4 text-[#00B944]" />
          <span>Platform Warga RT, RW, dan Desa</span>
        </div>

        <h1 className="mx-auto mt-6 max-w-2xl text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl sm:leading-[1.12]">
          Satu Ruang Digital untuk{" "}
          <span className="text-[#0D6E48]">Gotong Royong</span> &amp; Komunitas
          Desa
        </h1>

        <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
          Satukan data kependudukan, pengumuman resmi, peta kebutuhan warga,
          forum diskusi lokal, dan chat tetangga dalam satu aplikasi ringan yang
          siap dipakai di ponsel maupun desktop.
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={onQuickDemo}
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#00B944] px-7 text-sm font-bold text-white shadow-md transition-all hover:bg-[#00A23B] active:scale-[0.99] sm:w-auto"
          >
            <span>Coba Demo Langsung (Ngijon RT 03)</span>
            <ArrowRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onOpenAuth}
            className="inline-flex h-12 w-full items-center justify-center rounded-xl border border-[#22C55E] bg-white px-7 text-sm font-bold text-[#0D6E48] transition-colors hover:bg-emerald-50 sm:w-auto"
          >
            Masuk / Daftar Warga
          </button>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-slate-600">
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-[#00B944]" />
            Gratis untuk RT/RW
          </span>
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-[#00B944]" />
            Offline-First &amp; Ringan
          </span>
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-[#00B944]" />
            Isolasi Data per Wilayah (RLS)
          </span>
        </div>
      </section>

      {/* Core Features Grid */}
      <section className="mx-auto max-w-5xl px-5 py-10">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-slate-900">
            Semua Kebutuhan Warga dalam Satu Genggaman
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Dirancang khusus agar mudah dipakai oleh semua kalangan usia di
            lingkungan desa.
          </p>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-[#0D6E48]">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-4 text-base font-bold text-slate-900">
                  {f.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  {f.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section className="mx-auto max-w-5xl px-5 py-12">
        <div className="rounded-3xl border border-emerald-200 bg-white p-7 shadow-sm md:p-10">
          <h2 className="text-center text-2xl font-bold text-[#0D6E48]">
            Mulai dalam 3 Langkah
          </h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {STEPS.map((s) => (
              <div key={s.num} className="space-y-2">
                <span className="inline-block rounded-lg bg-emerald-100 px-2.5 py-1 font-mono text-xs font-bold text-[#0D6E48]">
                  {s.num}
                </span>
                <h3 className="text-base font-bold text-slate-900">{s.title}</h3>
                <p className="text-xs leading-relaxed text-slate-600">
                  {s.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Extensible Group Apps Callout */}
      <section className="mx-auto max-w-5xl px-5 py-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-[#0D6E48] p-7 text-white shadow-md md:flex-row md:items-center md:p-10">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold">
              <Puzzle className="h-3.5 w-3.5" />
              <span>Ekosistem Aplikasi Grup</span>
            </div>
            <h2 className="mt-3 text-2xl font-bold">
              Tambahkan Polling, Jadwal Ronda, hingga Aplikasi Kustom Desa
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-emerald-100 sm:text-sm">
              Pengurus dan developer lokal dapat memasang alat komunitas
              langsung ke dalam grup RT/Desa—mulai dari musyawarah warga hingga
              transparansi kas RT.
            </p>
          </div>
          <button
            type="button"
            onClick={onQuickDemo}
            className="inline-flex h-11 shrink-0 items-center gap-2 rounded-xl bg-white px-5 text-xs font-bold text-[#0D6E48] shadow hover:bg-emerald-50"
          >
            <BarChart3 className="h-4 w-4" />
            <span>Lihat di Demo</span>
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-10 border-t border-emerald-200/70 bg-white/60 py-8">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 px-5 text-xs text-slate-600 sm:flex-row">
          <div className="flex items-center gap-2">
            <LokalhostLogo className="h-6 w-6 text-[#0D6E48]" />
            <span className="font-bold text-[#0D6E48]">Lokalhost</span>
            <span>· Platform Warga &amp; Gotong Royong</span>
          </div>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={onOpenAuth}
              className="font-semibold text-[#0D6E48] hover:underline"
            >
              Masuk
            </button>
            <button
              type="button"
              onClick={onQuickDemo}
              className="font-semibold text-[#0D6E48] hover:underline"
            >
              Demo Ngijon RT 03
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
