import Link from "next/link";
import { LokalhostLogo } from "@/components/lokalhost-logo";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#E7F9EE] px-6 text-center">
      <LokalhostLogo className="mb-4 h-14 w-14 text-[#0D6E48]" />
      <h1 className="text-2xl font-bold text-slate-900">404</h1>
      <p className="mt-1 text-sm font-medium text-slate-600">
        Halaman tidak ditemukan
      </p>
      <Link
        href="/"
        className="mt-5 inline-flex h-10 items-center justify-center rounded-xl bg-[#0D6E48] px-5 text-xs font-bold text-white hover:bg-[#095436]"
      >
        Kembali ke Beranda
      </Link>
    </div>
  );
}
