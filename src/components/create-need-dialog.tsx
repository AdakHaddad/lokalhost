"use client";

import React, { useState } from "react";
import { MapPin } from "lucide-react";
import { useAppStore } from "@/lib/store";
import type { NeedCategory, NeedUrgency } from "@/lib/types";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface CreateNeedDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated?: (needId: string) => void;
}

export function CreateNeedDialog({
  open,
  onOpenChange,
  onCreated,
}: CreateNeedDialogProps) {
  const { addNeed } = useAppStore();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<NeedCategory>("Transport");
  const [urgency, setUrgency] = useState<NeedUrgency>("Normal");
  const [pinPos, setPinPos] = useState<{ x: number; y: number }>({
    x: 48,
    y: 48,
  });

  const handleMapPick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.min(88, Math.max(12, Math.round(((e.clientX - rect.left) / rect.width) * 100)));
    const y = Math.min(82, Math.max(18, Math.round(((e.clientY - rect.top) / rect.height) * 100)));
    setPinPos({ x, y });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const created = await addNeed({
      title,
      description,
      category,
      urgency,
      mapX: pinPos.x,
      mapY: pinPos.y,
    });
    setTitle("");
    setDescription("");
    setCategory("Transport");
    setUrgency("Normal");
    onOpenChange(false);
    onCreated?.(created.id);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[88vh] max-w-sm overflow-y-auto rounded-2xl">
        <DialogHeader>
          <DialogTitle className="text-[#0D6E48]">
            Buat Permintaan Bantuan
          </DialogTitle>
          <DialogDescription>
            Isi detail kebutuhan dan ketuk peta untuk menandai titik lokasi.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="mt-2 space-y-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Judul Kebutuhan
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Butuh tumpangan ke pasar Minggir"
              className="h-10 w-full rounded-xl border border-emerald-200 px-3 text-sm focus:border-[#00B944] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Kategori
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as NeedCategory)}
                className="h-10 w-full rounded-xl border border-emerald-200 bg-white px-2.5 text-sm focus:border-[#00B944] focus:outline-none"
              >
                <option value="Transport">Transport</option>
                <option value="Alat">Alat</option>
                <option value="Makanan">Makanan</option>
                <option value="Lainnya">Lainnya</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Prioritas
              </label>
              <select
                value={urgency}
                onChange={(e) => setUrgency(e.target.value as NeedUrgency)}
                className="h-10 w-full rounded-xl border border-emerald-200 bg-white px-2.5 text-sm focus:border-[#00B944] focus:outline-none"
              >
                <option value="Normal">Normal</option>
                <option value="Mendesak">Mendesak</option>
              </select>
            </div>
          </div>

          {/* Interactive Mini-Map Pin Picker */}
          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700">
                Titik Lokasi di Peta
              </label>
              <span className="text-[10px] font-medium text-[#0D6E48]">
                Ketuk peta untuk geser pin
              </span>
            </div>
            <div
              onClick={handleMapPick}
              role="button"
              tabIndex={0}
              aria-label="Pilih lokasi pin di peta"
              className="relative h-32 w-full cursor-crosshair overflow-hidden rounded-xl border border-emerald-200 bg-[#E3F2E6]"
            >
              <svg
                viewBox="0 0 300 140"
                preserveAspectRatio="none"
                className="pointer-events-none h-full w-full"
                aria-hidden="true"
              >
                <rect width="300" height="140" fill="#E3F2E6" />
                <polygon points="40,20 130,15 120,75 30,80" fill="#CAE6D0" />
                <polygon points="170,50 270,45 280,115 180,120" fill="#CBE7D1" />
                <path d="M 90 0 L 110 140" stroke="#fff" strokeWidth="6" />
                <path d="M 0 65 L 300 85" stroke="#fff" strokeWidth="6" />
                <path d="M 210 0 L 195 140" stroke="#fff" strokeWidth="5" />
              </svg>
              <div
                style={{ left: `${pinPos.x}%`, top: `${pinPos.y}%` }}
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-full transition-all"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0D6E48] text-white shadow-md ring-2 ring-white">
                  <MapPin className="h-4 w-4" />
                </div>
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Keterangan Tambahan
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Jelaskan waktu, lokasi, atau detail bantuan..."
              className="w-full rounded-xl border border-emerald-200 p-3 text-sm focus:border-[#00B944] focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="h-10 rounded-xl border border-slate-200 px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              className="h-10 rounded-xl bg-[#0D6E48] px-5 text-xs font-bold text-white hover:bg-[#095436]"
            >
              Kirim Permintaan
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
