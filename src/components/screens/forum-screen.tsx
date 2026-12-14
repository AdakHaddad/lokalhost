"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowBigUp,
  ArrowUpDown,
  BarChart3,
  Bookmark,
  Check,
  Code2,
  ImagePlus,
  MessageCircle,
  MessageSquare,
  Plus,
  Puzzle,
  Reply,
  SendHorizontal,
  Share2,
  Trash2,
  X,
} from "lucide-react";
import { useAppStore } from "@/lib/store";
import type {
  ForumComment,
  ForumFlair,
  ForumPost,
  GroupAppWidgetType,
} from "@/lib/types";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const FLAIRS: ("Semua" | "Tersimpan" | ForumFlair)[] = [
  "Semua",
  "Tersimpan",
  "Aspirasi RT",
  "UMKM",
  "Keamanan",
  "Tanya Warga",
  "Kegiatan",
];

function getFlairStyle(flair: ForumFlair): string {
  switch (flair) {
    case "Aspirasi RT":
      return "bg-blue-100 text-blue-800";
    case "UMKM":
      return "bg-amber-100 text-amber-800";
    case "Keamanan":
      return "bg-red-100 text-red-800";
    case "Kegiatan":
      return "bg-emerald-100 text-emerald-800";
    default:
      return "bg-purple-100 text-purple-800";
  }
}

interface ForumScreenProps {
  onOpenChat: (personName: string, rt: string, contextTitle?: string) => void;
  onSharedToGroup?: (conversationId: string) => void;
}

export function ForumScreen({
  onOpenChat,
  onSharedToGroup,
}: ForumScreenProps) {
  const {
    user,
    forumPosts,
    forumComments,
    groupApps,
    createForumPost,
    toggleForumUpvote,
    addForumComment,
    voteForumPoll,
    toggleSavePost,
    deleteForumPost,
    sharePostToGroupChat,
    toggleGroupApp,
    registerGroupApp,
  } = useAppStore();

  const [query, setQuery] = useState("");
  const [selectedFlair, setSelectedFlair] = useState<
    "Semua" | "Tersimpan" | ForumFlair
  >("Semua");
  const [sortBy, setSortBy] = useState<"newest" | "popular">("newest");
  const [sharedToast, setSharedToast] = useState("");

  // Create Post Dialog
  const [createOpen, setCreateOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [flair, setFlair] = useState<ForumFlair>("Tanya Warga");
  const [imagePreview, setImagePreview] = useState<string | undefined>(
    undefined
  );
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [attachPoll, setAttachPoll] = useState(false);
  const [pollQuestion, setPollQuestion] = useState("");
  const [pollOpt1, setPollOpt1] = useState("");
  const [pollOpt2, setPollOpt2] = useState("");
  const [pollOpt3, setPollOpt3] = useState("");

  // Post Detail / Comments Dialog
  const [activePostId, setActivePostId] = useState<string | null>(null);
  const [commentDraft, setCommentDraft] = useState("");
  const [replyingTo, setReplyingTo] = useState<ForumComment | null>(null);

  // Group Apps Dialog
  const [appsOpen, setAppsOpen] = useState(false);
  const [appsView, setAppsView] = useState<"browse" | "register">("browse");
  const [devName, setDevName] = useState("");
  const [devSlug, setDevSlug] = useState("");
  const [devDesc, setDevDesc] = useState("");
  const [devWidgetType, setDevWidgetType] =
    useState<GroupAppWidgetType>("poll");
  const [devWebhookUrl, setDevWebhookUrl] = useState("");

  const pollsAppInstalled = useMemo(
    () => groupApps.some((a) => a.slug === "polls" && a.installed),
    [groupApps]
  );
  const installedCount = useMemo(
    () => groupApps.filter((a) => a.installed).length,
    [groupApps]
  );

  const filteredPosts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = forumPosts.filter((p) => {
      if (selectedFlair === "Tersimpan") {
        if (!p.savedByMe) return false;
      } else if (selectedFlair !== "Semua" && p.flair !== selectedFlair) {
        return false;
      }
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.body.toLowerCase().includes(q) ||
        p.authorName.toLowerCase().includes(q)
      );
    });
    return [...list].sort((a, b) =>
      sortBy === "popular"
        ? b.upvotes - a.upvotes
        : b.createdAtTimestamp - a.createdAtTimestamp
    );
  }, [forumPosts, query, selectedFlair, sortBy]);

  const activePost: ForumPost | null = useMemo(
    () => forumPosts.find((p) => p.id === activePostId) ?? null,
    [forumPosts, activePostId]
  );

  const activeComments = useMemo(
    () => forumComments.filter((c) => c.postId === activePostId),
    [forumComments, activePostId]
  );

  const topLevelComments = useMemo(
    () => activeComments.filter((c) => !c.parentId),
    [activeComments]
  );

  const repliesByParentId = useMemo(() => {
    const map = new Map<string, ForumComment[]>();
    for (const c of activeComments) {
      if (!c.parentId) continue;
      const list = map.get(c.parentId) ?? [];
      list.push(c);
      map.set(c.parentId, list);
    }
    return map;
  }, [activeComments]);

  const handleImagePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setImagePreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    await createForumPost({
      title,
      body,
      flair,
      imageUrl: imagePreview,
      imageFile,
      pollQuestion: attachPoll ? pollQuestion : undefined,
      pollOptions: attachPoll ? [pollOpt1, pollOpt2, pollOpt3] : undefined,
    });
    setTitle("");
    setBody("");
    setFlair("Tanya Warga");
    setImagePreview(undefined);
    setImageFile(null);
    setAttachPoll(false);
    setPollQuestion("");
    setPollOpt1("");
    setPollOpt2("");
    setPollOpt3("");
    setCreateOpen(false);
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePostId || !commentDraft.trim()) return;
    await addForumComment(activePostId, commentDraft, replyingTo?.id);
    setCommentDraft("");
    setReplyingTo(null);
  };

  const handleShare = async (post: ForumPost) => {
    const convId = await sharePostToGroupChat(post);
    if (convId && onSharedToGroup) {
      onSharedToGroup(convId);
      return;
    }
    setSharedToast("Dibagikan ke grup Warga Desa");
    setTimeout(() => setSharedToast(""), 2500);
  };

  const handleRegisterApp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!devName.trim()) return;
    registerGroupApp({
      name: devName,
      slug: devSlug || devName.toLowerCase().replace(/\s+/g, "-"),
      description: devDesc,
      widgetType: devWidgetType,
      webhookUrl: devWidgetType === "webhook" ? devWebhookUrl : undefined,
    });
    setDevName("");
    setDevSlug("");
    setDevDesc("");
    setDevWebhookUrl("");
    setAppsView("browse");
  };

  return (
    <div className="relative flex flex-1 flex-col bg-[#E7F9EE] px-4 pt-5 pb-20">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold text-[#0D6E48]">Diskusi Warga</h1>
          <p className="text-xs text-slate-600">
            Forum {user.desa} {user.rt}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setAppsView("browse");
            setAppsOpen(true);
          }}
          className="flex items-center gap-1.5 rounded-xl border border-[#22C55E] bg-white px-3 py-2 text-xs font-bold text-[#0D6E48] shadow-sm transition-colors hover:bg-emerald-50"
        >
          <Puzzle className="h-4 w-4" />
          <span>Aplikasi</span>
          <span className="rounded-full bg-[#0D6E48] px-1.5 py-0.5 text-[10px] text-white">
            {installedCount}
          </span>
        </button>
      </div>

      {sharedToast && (
        <div className="mt-2 rounded-xl bg-[#0D6E48] px-3 py-2 text-center text-xs font-semibold text-white shadow">
          {sharedToast}
        </div>
      )}

      {/* Search */}
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Cari topik, aspirasi, atau UMKM warga..."
        className="mt-3.5 h-11 w-full rounded-full border border-[#22C55E] bg-white px-4 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#00B944]/30"
      />

      {/* Flair Filter Pills */}
      <div className="mt-3 flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {FLAIRS.map((item) => {
          const active = selectedFlair === item;
          return (
            <button
              key={item}
              type="button"
              onClick={() => setSelectedFlair(item)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold shadow-sm transition-colors ${
                active
                  ? "bg-[#0D6E48] text-white"
                  : "bg-white text-slate-700 hover:bg-emerald-50"
              }`}
            >
              {item}
            </button>
          );
        })}
      </div>

      {/* Sort Row */}
      <div className="mt-3 flex items-center justify-between px-1">
        <span className="text-xs font-medium text-slate-600">
          {filteredPosts.length} diskusi warga
        </span>
        <button
          type="button"
          onClick={() =>
            setSortBy((p) => (p === "newest" ? "popular" : "newest"))
          }
          className="flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-slate-600 hover:bg-white/70"
        >
          <span>{sortBy === "newest" ? "Terbaru" : "Populer"}</span>
          <ArrowUpDown className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Forum Posts Feed */}
      <div className="mt-2.5 space-y-3">
        {filteredPosts.map((post) => {
          const commentCount = forumComments.filter(
            (c) => c.postId === post.id
          ).length;
          const totalPollVotes = post.poll
            ? post.poll.options.reduce((sum, o) => sum + o.votes, 0)
            : 0;
          const isOwnPost =
            post.authorId === user.id || post.authorName === user.name;

          return (
            <article
              key={post.id}
              className="rounded-2xl bg-white p-4 shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${getFlairStyle(
                    post.flair
                  )}`}
                >
                  {post.flair}
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-slate-500">
                    {post.authorName} · {post.authorRt} · {post.createdAtLabel}
                  </span>
                  {isOwnPost && (
                    <button
                      type="button"
                      onClick={() => deleteForumPost(post.id)}
                      aria-label="Hapus diskusi"
                      className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setReplyingTo(null);
                  setActivePostId(post.id);
                }}
                className="mt-2 block w-full text-left"
              >
                <h2 className="text-[15px] font-bold leading-snug text-slate-900">
                  {post.title}
                </h2>
                {post.body && (
                  <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-slate-600">
                    {post.body}
                  </p>
                )}
              </button>

              {/* Post Media Image */}
              {post.imageUrl && (
                <button
                  type="button"
                  onClick={() => {
                    setReplyingTo(null);
                    setActivePostId(post.id);
                  }}
                  className="mt-2.5 block w-full overflow-hidden rounded-xl border border-emerald-100"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={post.imageUrl}
                    alt={post.title}
                    className="max-h-56 w-full object-cover"
                  />
                </button>
              )}

              {/* Poll Widget */}
              {post.poll && pollsAppInstalled && (
                <div className="mt-3 rounded-xl border border-emerald-100 bg-emerald-50/50 p-3">
                  <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold text-[#0D6E48]">
                    <BarChart3 className="h-3.5 w-3.5" />
                    <span>{post.poll.question}</span>
                  </div>
                  <div className="space-y-1.5">
                    {post.poll.options.map((opt) => {
                      const pct =
                        totalPollVotes > 0
                          ? Math.round((opt.votes / totalPollVotes) * 100)
                          : 0;
                      const picked = post.poll?.votedOptionId === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => voteForumPoll(post.id, opt.id)}
                          className={`relative w-full overflow-hidden rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                            picked
                              ? "border-[#0D6E48] bg-white font-bold text-[#0D6E48]"
                              : "border-emerald-100 bg-white text-slate-700 hover:border-emerald-300"
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            style={{ width: `${pct}%` }}
                            className="absolute inset-y-0 left-0 bg-emerald-200/45 transition-all"
                          />
                          <span className="relative flex items-center justify-between gap-2">
                            <span className="flex items-center gap-1.5">
                              {picked && <Check className="h-3.5 w-3.5" />}
                              <span>{opt.label}</span>
                            </span>
                            <span className="text-[11px] font-semibold text-slate-600">
                              {pct}% ({opt.votes})
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <p className="mt-1.5 text-right text-[10px] text-slate-500">
                    {totalPollVotes} suara · App: Polling Musyawarah
                  </p>
                </div>
              )}

              {/* Post Actions */}
              <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-2.5">
                <button
                  type="button"
                  onClick={() => toggleForumUpvote(post.id)}
                  className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold transition-colors ${
                    post.upvotedByMe
                      ? "bg-[#0D6E48] text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-emerald-50 hover:text-[#0D6E48]"
                  }`}
                >
                  <ArrowBigUp className="h-4 w-4" />
                  <span>{post.upvotes}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setReplyingTo(null);
                    setActivePostId(post.id);
                  }}
                  className="flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:text-[#0D6E48]"
                >
                  <MessageSquare className="h-3.5 w-3.5" />
                  <span>{commentCount}</span>
                </button>

                <button
                  type="button"
                  onClick={() => toggleSavePost(post.id)}
                  aria-label="Simpan diskusi"
                  className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold transition-colors ${
                    post.savedByMe
                      ? "bg-amber-100 text-amber-800"
                      : "bg-slate-100 text-slate-700 hover:bg-amber-50"
                  }`}
                >
                  <Bookmark
                    className="h-3.5 w-3.5"
                    fill={post.savedByMe ? "currentColor" : "none"}
                  />
                </button>

                <button
                  type="button"
                  onClick={() => handleShare(post)}
                  aria-label="Bagikan ke grup Warga Desa"
                  className="flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:text-[#0D6E48]"
                >
                  <Share2 className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onOpenChat(post.authorName, post.authorRt, post.title)
                  }
                  className="ml-auto flex items-center gap-1 rounded-full border border-emerald-200 bg-white px-3 py-1 text-xs font-bold text-[#0D6E48] hover:bg-emerald-50"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span>DM</span>
                </button>
              </div>
            </article>
          );
        })}

        {filteredPosts.length === 0 && (
          <div className="rounded-2xl bg-white p-6 text-center text-xs text-slate-500 shadow-sm">
            Belum ada diskusi yang cocok dengan filter ini.
          </div>
        )}
      </div>

      {/* FAB (+) Create Discussion */}
      <button
        type="button"
        onClick={() => setCreateOpen(true)}
        aria-label="Buat diskusi baru"
        className="fixed right-6 bottom-20 z-20 flex h-14 w-14 items-center justify-center rounded-full bg-white text-[#00B944] shadow-lg ring-1 ring-emerald-100 transition-transform hover:scale-105 active:scale-95 md:absolute"
      >
        <Plus className="h-8 w-8" strokeWidth={2.5} />
      </button>

      {/* Create Post Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-h-[85vh] max-w-sm overflow-y-auto rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-[#0D6E48]">
              Buat Diskusi Warga
            </DialogTitle>
            <DialogDescription>
              Bagikan foto, ide, tanya warga, info UMKM, atau buat polling.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreatePost} className="mt-2 space-y-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Topik / Flair
              </label>
              <select
                value={flair}
                onChange={(e) => setFlair(e.target.value as ForumFlair)}
                className="h-10 w-full rounded-xl border border-emerald-200 bg-white px-3 text-sm focus:border-[#00B944] focus:outline-none"
              >
                <option value="Tanya Warga">Tanya Warga</option>
                <option value="Aspirasi RT">Aspirasi RT</option>
                <option value="UMKM">UMKM</option>
                <option value="Keamanan">Keamanan</option>
                <option value="Kegiatan">Kegiatan</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Judul Diskusi
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Usulan pemasangan cermin cembung di pertigaan"
                className="h-10 w-full rounded-xl border border-emerald-200 px-3 text-sm focus:border-[#00B944] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Isi Diskusi
              </label>
              <textarea
                rows={3}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Ceritakan detailnya di sini..."
                className="w-full rounded-xl border border-emerald-200 p-3 text-sm focus:border-[#00B944] focus:outline-none"
              />
            </div>

            {/* Photo Attachment */}
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Foto / Gambar (Opsional)
              </label>
              {imagePreview ? (
                <div className="relative overflow-hidden rounded-xl border border-emerald-200">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imagePreview}
                    alt="Preview lampiran"
                    className="max-h-40 w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setImagePreview(undefined);
                      setImageFile(null);
                    }}
                    aria-label="Hapus foto"
                    className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/60 text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-emerald-300 bg-emerald-50/40 py-3 text-xs font-semibold text-[#0D6E48] hover:bg-emerald-50">
                  <ImagePlus className="h-4 w-4" />
                  <span>Pilih Foto dari Perangkat</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImagePick}
                    className="hidden"
                  />
                </label>
              )}
            </div>

            {pollsAppInstalled && (
              <div className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-3">
                <label className="flex cursor-pointer items-center justify-between text-xs font-bold text-[#0D6E48]">
                  <span className="flex items-center gap-1.5">
                    <BarChart3 className="h-4 w-4" />
                    Lampirkan Polling (App)
                  </span>
                  <input
                    type="checkbox"
                    checked={attachPoll}
                    onChange={(e) => setAttachPoll(e.target.checked)}
                    className="h-4 w-4 accent-[#0D6E48]"
                  />
                </label>

                {attachPoll && (
                  <div className="mt-2.5 space-y-2">
                    <input
                      type="text"
                      value={pollQuestion}
                      onChange={(e) => setPollQuestion(e.target.value)}
                      placeholder="Pertanyaan polling..."
                      className="h-9 w-full rounded-lg border border-emerald-200 bg-white px-2.5 text-xs focus:outline-none"
                    />
                    <input
                      type="text"
                      value={pollOpt1}
                      onChange={(e) => setPollOpt1(e.target.value)}
                      placeholder="Pilihan 1"
                      className="h-9 w-full rounded-lg border border-emerald-200 bg-white px-2.5 text-xs focus:outline-none"
                    />
                    <input
                      type="text"
                      value={pollOpt2}
                      onChange={(e) => setPollOpt2(e.target.value)}
                      placeholder="Pilihan 2"
                      className="h-9 w-full rounded-lg border border-emerald-200 bg-white px-2.5 text-xs focus:outline-none"
                    />
                    <input
                      type="text"
                      value={pollOpt3}
                      onChange={(e) => setPollOpt3(e.target.value)}
                      placeholder="Pilihan 3 (opsional)"
                      className="h-9 w-full rounded-lg border border-emerald-200 bg-white px-2.5 text-xs focus:outline-none"
                    />
                  </div>
                )}
              </div>
            )}

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="h-10 rounded-xl border border-slate-200 px-4 text-xs font-semibold text-slate-700"
              >
                Batal
              </button>
              <button
                type="submit"
                className="h-10 rounded-xl bg-[#0D6E48] px-5 text-xs font-bold text-white hover:bg-[#095436]"
              >
                Terbitkan
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Post Comments & Nested Replies Dialog */}
      <Dialog
        open={Boolean(activePost)}
        onOpenChange={(open) => {
          if (!open) {
            setActivePostId(null);
            setReplyingTo(null);
          }
        }}
      >
        <DialogContent className="flex max-h-[85vh] max-w-sm flex-col rounded-2xl">
          {activePost && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${getFlairStyle(
                      activePost.flair
                    )}`}
                  >
                    {activePost.flair}
                  </span>
                  <span className="text-[11px] text-slate-500">
                    {activePost.authorName} · {activePost.authorRt}
                  </span>
                </div>
                <DialogTitle className="mt-1 text-left text-base">
                  {activePost.title}
                </DialogTitle>
                {activePost.body && (
                  <DialogDescription className="text-left text-xs text-slate-600">
                    {activePost.body}
                  </DialogDescription>
                )}
              </DialogHeader>

              {activePost.imageUrl && (
                <div className="overflow-hidden rounded-xl border border-emerald-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={activePost.imageUrl}
                    alt={activePost.title}
                    className="max-h-44 w-full object-cover"
                  />
                </div>
              )}

              <div className="mt-2 flex-1 space-y-2.5 overflow-y-auto pr-1">
                {topLevelComments.map((cmt) => {
                  const replies = repliesByParentId.get(cmt.id) ?? [];
                  return (
                    <div key={cmt.id} className="space-y-1.5">
                      <div className="rounded-xl bg-emerald-50/70 p-3 text-xs">
                        <div className="flex items-center justify-between text-[11px] font-bold text-[#0D6E48]">
                          <span>
                            {cmt.authorName} ({cmt.authorRt})
                          </span>
                          <span className="font-normal text-slate-500">
                            {cmt.createdAtLabel}
                          </span>
                        </div>
                        <p className="mt-1 leading-relaxed text-slate-700">
                          {cmt.body}
                        </p>
                        <button
                          type="button"
                          onClick={() => setReplyingTo(cmt)}
                          className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-bold text-[#0D6E48] hover:underline"
                        >
                          <Reply className="h-3 w-3" />
                          <span>Balas</span>
                        </button>
                      </div>

                      {replies.map((rep) => (
                        <div
                          key={rep.id}
                          className="ml-5 rounded-xl border-l-2 border-[#0D6E48]/40 bg-slate-50 p-2.5 text-xs"
                        >
                          <div className="flex items-center justify-between text-[11px] font-bold text-[#0D6E48]">
                            <span>
                              {rep.authorName} ({rep.authorRt})
                            </span>
                            <span className="font-normal text-slate-500">
                              {rep.createdAtLabel}
                            </span>
                          </div>
                          <p className="mt-1 leading-relaxed text-slate-700">
                            {rep.body}
                          </p>
                        </div>
                      ))}
                    </div>
                  );
                })}
                {topLevelComments.length === 0 && (
                  <p className="py-4 text-center text-xs text-slate-500">
                    Belum ada komentar. Jadilah yang pertama menanggapi!
                  </p>
                )}
              </div>

              {replyingTo && (
                <div className="flex items-center justify-between rounded-lg bg-emerald-50 px-3 py-1.5 text-[11px] text-[#0D6E48]">
                  <span>Membalas {replyingTo.authorName}</span>
                  <button
                    type="button"
                    onClick={() => setReplyingTo(null)}
                    className="font-bold hover:underline"
                  >
                    Batal
                  </button>
                </div>
              )}

              <form
                onSubmit={handleAddComment}
                className="mt-1 flex items-center gap-2 border-t border-slate-100 pt-3"
              >
                <input
                  type="text"
                  value={commentDraft}
                  onChange={(e) => setCommentDraft(e.target.value)}
                  placeholder={
                    replyingTo
                      ? `Balas ${replyingTo.authorName}...`
                      : "Tulis komentar..."
                  }
                  className="h-10 flex-1 rounded-full border border-emerald-200 px-3.5 text-xs focus:border-[#00B944] focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Kirim komentar"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0D6E48] text-white hover:bg-[#095436]"
                >
                  <SendHorizontal className="h-4 w-4" />
                </button>
              </form>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Group Apps & Developer Registry Dialog */}
      <Dialog open={appsOpen} onOpenChange={setAppsOpen}>
        <DialogContent className="max-h-[85vh] max-w-sm overflow-y-auto rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-[#0D6E48]">
              <Puzzle className="h-5 w-5" />
              <span>Aplikasi Grup {user.rt}</span>
            </DialogTitle>
            <DialogDescription>
              Pasang alat komunitas atau daftarkan aplikasi buatan developer
              untuk grup Anda.
            </DialogDescription>
          </DialogHeader>

          <div className="mt-1 flex gap-2 border-b border-slate-100 pb-2">
            <button
              type="button"
              onClick={() => setAppsView("browse")}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                appsView === "browse"
                  ? "bg-[#0D6E48] text-white"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              Daftar Aplikasi
            </button>
            <button
              type="button"
              onClick={() => setAppsView("register")}
              className={`flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold ${
                appsView === "register"
                  ? "bg-[#0D6E48] text-white"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              <Code2 className="h-3.5 w-3.5" />
              <span>Daftarkan App (Dev)</span>
            </button>
          </div>

          {appsView === "browse" ? (
            <div className="mt-2 space-y-2.5">
              {groupApps.map((app) => (
                <div
                  key={app.id}
                  className="rounded-xl border border-emerald-100 bg-emerald-50/30 p-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <h3 className="text-sm font-bold text-slate-900">
                          {app.name}
                        </h3>
                        {app.isFirstParty && (
                          <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[9px] font-bold text-[#0D6E48]">
                            Resmi
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500">
                        oleh {app.developerName} · {app.widgetType}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleGroupApp(app.id)}
                      className={`shrink-0 rounded-lg px-3 py-1.5 text-[11px] font-bold transition-colors ${
                        app.installed
                          ? "bg-[#0D6E48] text-white"
                          : "border border-[#22C55E] bg-white text-[#0D6E48]"
                      }`}
                    >
                      {app.installed ? "Terpasang" : "Pasang"}
                    </button>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {app.description}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <form onSubmit={handleRegisterApp} className="mt-2 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Nama Aplikasi
                </label>
                <input
                  type="text"
                  required
                  value={devName}
                  onChange={(e) => setDevName(e.target.value)}
                  placeholder="Contoh: Jadwal Posyandu"
                  className="h-9 w-full rounded-xl border border-emerald-200 px-3 text-xs focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Slug
                  </label>
                  <input
                    type="text"
                    value={devSlug}
                    onChange={(e) => setDevSlug(e.target.value)}
                    placeholder="jadwal-posyandu"
                    className="h-9 w-full rounded-xl border border-emerald-200 px-3 text-xs focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Tipe Widget
                  </label>
                  <select
                    value={devWidgetType}
                    onChange={(e) =>
                      setDevWidgetType(e.target.value as GroupAppWidgetType)
                    }
                    className="h-9 w-full rounded-xl border border-emerald-200 bg-white px-2 text-xs focus:outline-none"
                  >
                    <option value="poll">Poll</option>
                    <option value="checklist">Checklist</option>
                    <option value="webhook">Webhook</option>
                  </select>
                </div>
              </div>

              {devWidgetType === "webhook" && (
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Webhook Endpoint (HTTPS)
                  </label>
                  <input
                    type="url"
                    value={devWebhookUrl}
                    onChange={(e) => setDevWebhookUrl(e.target.value)}
                    placeholder="https://app.desa.id/webhook"
                    className="h-9 w-full rounded-xl border border-emerald-200 px-3 text-xs focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Deskripsi
                </label>
                <textarea
                  rows={2}
                  value={devDesc}
                  onChange={(e) => setDevDesc(e.target.value)}
                  placeholder="Apa fungsi aplikasi ini untuk warga?"
                  className="w-full rounded-xl border border-emerald-200 p-2.5 text-xs focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="h-10 w-full rounded-xl bg-[#0D6E48] text-xs font-bold text-white hover:bg-[#095436]"
              >
                Daftarkan &amp; Pasang ke Grup
              </button>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
