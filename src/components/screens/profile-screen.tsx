"use client";

import React, { useState } from "react";
import { useAppStore } from "@/lib/store";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function ProfileScreen() {
  const { user, updateProfile, logout } = useAppStore();
  const [editOpen, setEditOpen] = useState(false);
  const [name, setName] = useState(user.name);
  const [rt, setRt] = useState(user.rt);
  const [radius, setRadius] = useState(String(user.notificationRadiusKm));

  const initials = user.name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 1)
    .toUpperCase();

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name: name.trim() || user.name,
      rt: rt.trim() || user.rt,
      notificationRadiusKm: Number(radius) || 1,
    });
    setEditOpen(false);
  };

  return (
    <div className="flex flex-1 flex-col bg-[#E7F9EE] px-4 pt-8 pb-6">
      {/* User Header */}
      <div className="flex items-center gap-4">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-sky-600 to-teal-700 text-2xl font-bold text-white shadow-sm">
          {initials}
        </div>
        <div className="min-w-0">
          <h1 className="truncate text-lg font-bold text-slate-900">
            {user.name}
          </h1>
          <p className="text-sm text-slate-700">
            Warga {user.desa} {user.rt}
          </p>
        </div>
      </div>

      {/* Contribution Stats */}
      <div className="mt-6 grid grid-cols-2 gap-3.5">
        <div className="rounded-2xl bg-white p-4 shadow-sm">
          <p className="text-3xl font-bold text-slate-900">
            {user.helpedCount}
          </p>
          <p className="mt-1 text-xs font-medium text-slate-700">
            Bantuan diberikan
          </p>
        </div>
        <div className="rounded-2xl bg-white p-4 shadow-sm">
          <p className="text-3xl font-bold text-slate-900">
            {user.requestsCreatedCount}
          </p>
          <p className="mt-1 text-xs font-medium text-slate-700">
            Permintaan dibuat
          </p>
        </div>
      </div>

      {/* Village Info Card */}
      <div className="mt-5 space-y-4 rounded-2xl bg-white p-5 shadow-sm">
        <div>
          <h2 className="text-sm font-bold text-slate-900">Info Desa</h2>
          <p className="mt-1 text-xs text-slate-600">
            {user.kecamatan}, {user.kabupaten}
          </p>
        </div>

        <div>
          <h2 className="text-sm font-bold text-slate-900">
            Kontak Pemerintah Desa
          </h2>
          <p className="mt-1 text-xs text-slate-600">
            (0274) 321-1234 &nbsp; Senin-Jumat 08.00-16.00
          </p>
        </div>

        <div>
          <h2 className="text-sm font-bold text-slate-900">Notifikasi</h2>
          <p className="mt-1 text-xs text-slate-600">
            Kebutuhan baru dalam radius {user.notificationRadiusKm} km
          </p>
        </div>
      </div>

      {/* Actions */}
      <div className="mt-5 space-y-3">
        <button
          type="button"
          onClick={() => {
            setName(user.name);
            setRt(user.rt);
            setRadius(String(user.notificationRadiusKm));
            setEditOpen(true);
          }}
          className="h-12 w-full rounded-xl border border-slate-500 bg-white text-sm font-bold text-slate-900 shadow-sm transition-colors hover:bg-slate-50 active:scale-[0.99]"
        >
          Edit Profil
        </button>

        <button
          type="button"
          onClick={logout}
          className="h-12 w-full rounded-xl border border-red-500 bg-white text-sm font-bold text-red-600 shadow-sm transition-colors hover:bg-red-50 active:scale-[0.99]"
        >
          Keluar
        </button>
      </div>

      {/* Edit Profile Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-sm rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-[#0D6E48]">Edit Profil</DialogTitle>
            <DialogDescription>
              Perbarui informasi warga dan preferensi notifikasi Anda.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSave} className="mt-2 space-y-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Nama Lengkap
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-10 w-full rounded-xl border border-emerald-200 px-3 text-sm focus:border-[#00B944] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Unit RT
                </label>
                <select
                  value={rt}
                  onChange={(e) => setRt(e.target.value)}
                  className="h-10 w-full rounded-xl border border-emerald-200 bg-white px-2.5 text-sm focus:border-[#00B944] focus:outline-none"
                >
                  <option value="RT 01">RT 01</option>
                  <option value="RT 02">RT 02</option>
                  <option value="RT 03">RT 03</option>
                  <option value="RT 04">RT 04</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Radius Notifikasi
                </label>
                <select
                  value={radius}
                  onChange={(e) => setRadius(e.target.value)}
                  className="h-10 w-full rounded-xl border border-emerald-200 bg-white px-2.5 text-sm focus:border-[#00B944] focus:outline-none"
                >
                  <option value="1">1 km</option>
                  <option value="2">2 km</option>
                  <option value="5">5 km</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditOpen(false)}
                className="h-10 rounded-xl border border-slate-200 px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="submit"
                className="h-10 rounded-xl bg-[#0D6E48] px-5 text-xs font-bold text-white hover:bg-[#095436]"
              >
                Simpan
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
