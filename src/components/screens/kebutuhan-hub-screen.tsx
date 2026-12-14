"use client";

import React, { useState } from "react";
import { Map, List } from "lucide-react";
import { MapScreen } from "./map-screen";
import { NeedsScreen } from "./needs-screen";

interface KebutuhanHubScreenProps {
  onOpenChat: (personName: string, rt: string, contextTitle?: string) => void;
}

export function KebutuhanHubScreen({ onOpenChat }: KebutuhanHubScreenProps) {
  const [view, setView] = useState<"map" | "list">("list");

  return (
    <div className="relative flex flex-1 flex-col bg-[#E7F9EE]">
      {/* Floating View Switcher */}
      <div className="flex items-center justify-between border-b border-emerald-100/80 bg-white/80 px-4 py-2.5 backdrop-blur-sm">
        <span className="text-xs font-bold text-[#0D6E48]">
          Gotong Royong Warga
        </span>
        <div className="inline-flex rounded-full bg-emerald-100/70 p-0.5">
          <button
            type="button"
            onClick={() => setView("list")}
            className={`flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold transition-colors ${
              view === "list"
                ? "bg-[#0D6E48] text-white shadow-sm"
                : "text-[#0D6E48]"
            }`}
          >
            <List className="h-3.5 w-3.5" />
            <span>Daftar</span>
          </button>
          <button
            type="button"
            onClick={() => setView("map")}
            className={`flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold transition-colors ${
              view === "map"
                ? "bg-[#0D6E48] text-white shadow-sm"
                : "text-[#0D6E48]"
            }`}
          >
            <Map className="h-3.5 w-3.5" />
            <span>Peta</span>
          </button>
        </div>
      </div>

      {view === "map" ? (
        <MapScreen onOpenChat={onOpenChat} />
      ) : (
        <NeedsScreen onOpenChat={onOpenChat} />
      )}
    </div>
  );
}
