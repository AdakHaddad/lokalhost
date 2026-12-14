import type { NeedCategory, NeedItem } from "./types";

export type FilterOption = "Semua" | NeedCategory;

export const FILTER_OPTIONS: {
  id: FilterOption;
  label: string;
  textColor: string;
}[] = [
  { id: "Semua", label: "Semua", textColor: "text-slate-700" },
  { id: "Transport", label: "Transport", textColor: "text-[#2E44B8]" },
  { id: "Alat", label: "Alat", textColor: "text-[#9333EA]" },
  { id: "Makanan", label: "Makanan", textColor: "text-[#F59E0B]" },
  { id: "Lainnya", label: "•••", textColor: "text-slate-500" },
];

export function formatDistance(meters: number): string {
  if (meters >= 1000) {
    const km = meters / 1000;
    return `${Number.isInteger(km) ? km : km.toFixed(1)} km`;
  }
  return `${meters} m`;
}

export function getNeedBadge(need: NeedItem): {
  label: string;
  className: string;
} {
  if (need.urgency === "Mendesak") {
    return {
      label: "Mendesak",
      className: "bg-[#B91C1C] text-white",
    };
  }
  switch (need.category) {
    case "Transport":
      return { label: "Transport", className: "bg-[#2E44B8] text-white" };
    case "Alat":
      return { label: "Alat", className: "bg-[#9333EA] text-white" };
    case "Makanan":
      return { label: "Makanan", className: "bg-[#F59E0B] text-white" };
    default:
      return { label: "Lainnya", className: "bg-slate-600 text-white" };
  }
}

export function filterNeeds(
  needs: NeedItem[],
  query: string,
  category: FilterOption
): NeedItem[] {
  const q = query.trim().toLowerCase();
  return needs.filter((item) => {
    const matchesCat = category === "Semua" || item.category === category;
    if (!matchesCat) return false;
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.requesterName.toLowerCase().includes(q) ||
      item.requesterRt.toLowerCase().includes(q)
    );
  });
}
