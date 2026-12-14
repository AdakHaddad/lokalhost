import React from "react";
import {
  Home,
  Compass,
  MessageSquareText,
  MessageCircle,
  User,
} from "lucide-react";

export type AppTab = "home" | "needs" | "forum" | "chat" | "profile";

interface BottomNavProps {
  activeTab: AppTab;
  onChangeTab: (tab: AppTab) => void;
  unreadChatCount?: number;
}

const NAV_ITEMS: {
  id: AppTab;
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}[] = [
  { id: "home", label: "Beranda", icon: Home },
  { id: "needs", label: "Kebutuhan", icon: Compass },
  { id: "forum", label: "Forum", icon: MessageSquareText },
  { id: "chat", label: "Chat", icon: MessageCircle },
  { id: "profile", label: "Profil", icon: User },
];

export function BottomNav({
  activeTab,
  onChangeTab,
  unreadChatCount = 0,
}: BottomNavProps) {
  return (
    <nav
      aria-label="Navigasi utama"
      className="sticky bottom-0 z-30 w-full border-t border-emerald-100 bg-white/95 px-2 py-2 backdrop-blur"
    >
      <div className="grid grid-cols-5 items-center">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChangeTab(item.id)}
              aria-label={item.label}
              aria-current={isActive ? "page" : undefined}
              className="group relative flex flex-col items-center justify-center py-1.5 focus:outline-none"
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute inset-0 mx-auto my-auto h-11 w-14 rounded-full bg-emerald-400/35 blur-md transition-all"
                />
              )}
              <span
                className={`relative flex items-center justify-center transition-colors ${
                  isActive
                    ? "text-[#0D6E48]"
                    : "text-[#0F5132]/75 group-hover:text-[#0D6E48]"
                }`}
              >
                <Icon className="h-6 w-6" strokeWidth={isActive ? 2.4 : 1.9} />
                {item.id === "chat" && unreadChatCount > 0 && (
                  <span className="absolute -top-1.5 -right-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#0D6E48] px-1 text-[10px] font-bold text-white">
                    {unreadChatCount}
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
