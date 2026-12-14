"use client";

import React, { useEffect } from "react";
import { LokalhostLogo } from "@/components/lokalhost-logo";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application error:", error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#E7F9EE] px-6 text-center">
      <LokalhostLogo className="mb-4 h-14 w-14 text-[#0D6E48]" />
      <h1 className="text-xl font-bold text-slate-900">
        Terjadi gangguan sementara
      </h1>
      <p className="mt-2 max-w-xs text-xs leading-relaxed text-slate-600">
        Maaf, halaman tidak dapat dimuat dengan sempurna. Silakan coba muat
        ulang.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-5 h-10 rounded-xl bg-[#0D6E48] px-5 text-xs font-bold text-white hover:bg-[#095436]"
      >
        Coba Lagi
      </button>
    </div>
  );
}
