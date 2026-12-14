"use client";

import React, { useMemo, useState } from "react";
import { useAppStore } from "@/lib/store";
import { BottomNav, AppTab } from "@/components/bottom-nav";
import { LandingScreen } from "@/components/screens/landing-screen";
import { AuthScreen } from "@/components/screens/auth-screen";
import { HomeScreen } from "@/components/screens/home-screen";
import { KebutuhanHubScreen } from "@/components/screens/kebutuhan-hub-screen";
import { ForumScreen } from "@/components/screens/forum-screen";
import { ChatScreen } from "@/components/screens/chat-screen";
import { ProfileScreen } from "@/components/screens/profile-screen";

export default function LokalhostApp() {
  const {
    isAuthenticated,
    hydrated,
    conversations,
    openOrCreatePrivateChat,
    login,
    backendMode,
  } = useAppStore();
  const [showAuth, setShowAuth] = useState(false);
  const [activeTab, setActiveTab] = useState<AppTab>("home");
  const [activeConversationId, setActiveConversationId] = useState<
    string | null
  >(null);

  const unreadChatCount = useMemo(
    () => conversations.reduce((sum, c) => sum + c.unreadCount, 0),
    [conversations]
  );

  const handleOpenChatWithPerson = (
    personName: string,
    rt: string,
    contextTitle?: string
  ) => {
    const convId = openOrCreatePrivateChat(personName, rt, contextTitle);
    setActiveConversationId(convId);
    setActiveTab("chat");
  };

  const handleChangeTab = (tab: AppTab) => {
    setActiveTab(tab);
    if (tab !== "chat") {
      setActiveConversationId(null);
    }
  };

  const handleQuickDemo = () => {
    if (backendMode === "offline") {
      void login("muqtada@ngijon.desa.id", "wargangijon");
    } else {
      setShowAuth(true);
    }
  };

  if (!hydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#dff2e6]">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#0D6E48] border-t-transparent" />
      </div>
    );
  }

  if (!isAuthenticated && !showAuth) {
    return (
      <LandingScreen
        onOpenAuth={() => setShowAuth(true)}
        onQuickDemo={handleQuickDemo}
      />
    );
  }

  return (
    <div className="flex min-h-screen w-full justify-center bg-[#d2ebdc] md:py-6">
      <main className="relative flex min-h-screen w-full max-w-[430px] flex-col overflow-hidden bg-[#E7F9EE] shadow-2xl md:min-h-[844px] md:rounded-[32px] md:border md:border-emerald-200/80">
        {!isAuthenticated ? (
          <div className="flex flex-1 flex-col">
            <div className="px-5 pt-5">
              <button
                type="button"
                onClick={() => setShowAuth(false)}
                className="text-xs font-bold text-[#0D6E48] hover:underline"
              >
                ← Kembali ke Beranda
              </button>
            </div>
            <AuthScreen />
          </div>
        ) : (
          <>
            <div className="flex flex-1 flex-col overflow-y-auto">
              {activeTab === "home" && <HomeScreen />}
              {activeTab === "needs" && (
                <KebutuhanHubScreen onOpenChat={handleOpenChatWithPerson} />
              )}
              {activeTab === "forum" && (
                <ForumScreen
                  onOpenChat={handleOpenChatWithPerson}
                  onSharedToGroup={(convId) => {
                    setActiveConversationId(convId);
                    setActiveTab("chat");
                  }}
                />
              )}
              {activeTab === "chat" && (
                <ChatScreen
                  activeConversationId={activeConversationId}
                  onSelectConversation={setActiveConversationId}
                />
              )}
              {activeTab === "profile" && <ProfileScreen />}
            </div>
            <BottomNav
              activeTab={activeTab}
              onChangeTab={handleChangeTab}
              unreadChatCount={unreadChatCount}
            />
          </>
        )}
      </main>
    </div>
  );
}
