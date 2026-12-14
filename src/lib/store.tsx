"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { createSupabaseBrowserClient } from "./supabase/client";
import { isSupabaseConfigured } from "./supabase/config";
import type {
  Announcement,
  ChatMessage,
  Conversation,
  ForumComment,
  ForumFlair,
  ForumPost,
  GroupApp,
  GroupAppWidgetType,
  NeedCategory,
  NeedItem,
  NeedUrgency,
  PopulationStats,
  UserProfile,
} from "./types";

const STORAGE_KEY = "lokalhost_offline_v2";

const DEFAULT_USER: UserProfile = {
  id: "user-muqtada",
  name: "Muhammad Muqtada",
  email: "muqtada@ngijon.desa.id",
  rt: "RT 03",
  rw: "RW 02",
  desa: "Ngijon",
  kecamatan: "Kapanewon Minggir",
  kabupaten: "Kabupaten Sleman",
  phone: "0812-3456-7890",
  notificationRadiusKm: 1,
  helpedCount: 15,
  requestsCreatedCount: 3,
};

const INITIAL_STATS: PopulationStats = {
  totalPenduduk: 482,
  kepalaKeluarga: 138,
  lakiLaki: 236,
  perempuan: 246,
  lastUpdated: "Hari ini, 08.00",
};

const INITIAL_ANNOUNCEMENTS: Announcement[] = [
  {
    id: "ann-1",
    title: "Kerja Bakti Bersih Saluran Irigasi RT 03",
    content:
      "Dimohon kehadiran seluruh warga RT 03 pada hari Minggu pukul 07.00 WIB di pertigaan Pos Ronda untuk kerja bakti membersihkan saluran air menjelang musim hujan. Bawa cangkul atau sabit masing-masing.",
    author: "Pak Budi (Ketua RT 03)",
    date: "Hari ini, 07.30",
    category: "Kegiatan",
    isNew: true,
  },
  {
    id: "ann-2",
    title: "Posyandu Lansia & Balita Bulan Ini",
    content:
      "Pelayanan Posyandu akan dilaksanakan di Balai Dukuh Ngijon pada hari Rabu pukul 08.30 - 11.30 WIB. Tersedia pemeriksaan tekanan darah gratis dan pemberian makanan tambahan.",
    author: "Kader Kesehatan Desa",
    date: "Kemarin, 15.00",
    category: "Kesehatan",
    isNew: true,
  },
  {
    id: "ann-3",
    title: "Pemutakhiran Data Kartu Keluarga",
    content:
      "Bagi warga yang mengalami perubahan anggota keluarga (kelahiran, pindah, atau domisili baru) mohon melaporkan ke Sekretaris RT agar data kependudukan desa tetap sinkron.",
    author: "Sekretariat Desa",
    date: "3 hari lalu",
    category: "Administrasi",
  },
];

const INITIAL_NEEDS: NeedItem[] = [
  {
    id: "need-1",
    title: "Antar ke puskesmas",
    description:
      "Sumiyatu, 71 tahun, kontrol rutin besok pagi pukul 08.00 dan belum ada yang bisa mengantar",
    category: "Transport",
    urgency: "Mendesak",
    status: "open",
    requesterName: "Sumiyatu",
    requesterRt: "RT 03",
    distanceMeters: 300,
    createdAtLabel: "1 jam lalu",
    createdAtTimestamp: Date.now() - 3600 * 1000,
    mapX: 57,
    mapY: 43,
  },
  {
    id: "need-2",
    title: "Antar ke Bandara",
    description:
      "Butuh tumpangan motor atau mobil ke YIA besok subuh jam 05.00, patungan bensin siap.",
    category: "Transport",
    urgency: "Normal",
    status: "open",
    requesterName: "Andi",
    requesterRt: "RT 03",
    distanceMeters: 200,
    createdAtLabel: "1 jam lalu",
    createdAtTimestamp: Date.now() - 3700 * 1000,
    mapX: 30,
    mapY: 36,
  },
  {
    id: "need-3",
    title: "Pinjam tangga untuk perbaikan atap",
    description:
      "Genteng bocor di bagian dapur, butuh pinjam tangga aluminium 3 meter sekitar 2 jam saja.",
    category: "Alat",
    urgency: "Normal",
    status: "open",
    requesterName: "Budi",
    requesterRt: "RT 03",
    distanceMeters: 50,
    createdAtLabel: "1 jam lalu",
    createdAtTimestamp: Date.now() - 3800 * 1000,
    mapX: 68,
    mapY: 58,
  },
  {
    id: "need-4",
    title: "Kelebihan kue hajatan 20 pcs",
    description:
      "Masih ada kue kotak (lemper & risoles) layak konsumsi dari acara syukuran, silakan diambil di rumah.",
    category: "Makanan",
    urgency: "Normal",
    status: "open",
    requesterName: "Handayani",
    requesterRt: "RT 01",
    distanceMeters: 1000,
    createdAtLabel: "1 jam lalu",
    createdAtTimestamp: Date.now() - 3900 * 1000,
    mapX: 25,
    mapY: 62,
  },
];

const INITIAL_CONVERSATIONS: Conversation[] = [
  {
    id: "conv-warga-desa",
    type: "group",
    name: "Warga Desa",
    subtitle: "Grup Komunikasi Warga",
    initials: "WD",
    avatarColor: "from-sky-600 to-teal-700",
    lastMessage: "Anda: Selamat pagi Pak! Informasi apa ya?",
    lastTime: "09.12",
    unreadCount: 3,
  },
  {
    id: "conv-sumiyatu",
    type: "private",
    name: "Sumiyatu",
    subtitle: "RT 03",
    initials: "S",
    avatarColor: "from-violet-600 to-purple-600",
    lastMessage: "Oke terima kasih Mas saya sedang perlu tumpangan ke Puskesmas Minggir",
    lastTime: "08.40",
    unreadCount: 0,
  },
];

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: "msg-1",
    conversationId: "conv-warga-desa",
    senderName: "Pak Budi",
    isMe: false,
    text: "Selamat pagi semuanya! Ada informasi terbaru mengenai kegiatan desa.",
    time: "09:12",
    read: true,
  },
  {
    id: "msg-2",
    conversationId: "conv-warga-desa",
    senderName: "Anda",
    isMe: true,
    text: "Selamat pagi Pak! Informasi apa ya?",
    time: "09:12",
    read: true,
  },
  {
    id: "msg-3",
    conversationId: "conv-sumiyatu",
    senderName: "Anda",
    isMe: true,
    text: "Selamat pagi Bu! Saya bersedia mengantar ke puskesmas besok.",
    time: "08:40",
    read: true,
  },
  {
    id: "msg-4",
    conversationId: "conv-sumiyatu",
    senderName: "Sumiyatu",
    isMe: false,
    text: "Oke terima kasih Mas saya sedang perlu tumpangan ke Puskesmas Minggir",
    time: "08:40",
    read: true,
  },
];

const INITIAL_GROUP_APPS: GroupApp[] = [
  {
    id: "app-polls",
    slug: "polls",
    name: "Polling Musyawarah",
    description:
      "Buat jajak pendapat warga langsung di dalam postingan forum (1 suara per warga).",
    developerName: "Lokalhost Core",
    widgetType: "poll",
    scopes: ["read:group", "write:widgets"],
    isFirstParty: true,
    installed: true,
  },
  {
    id: "app-ronda",
    slug: "ronda",
    name: "Jadwal Ronda Malam",
    description:
      "Pantau giliran ronda malam dan absensi pos kamling RT 03 secara transparan.",
    developerName: "Lokalhost Core",
    widgetType: "checklist",
    scopes: ["read:group", "write:widgets"],
    isFirstParty: true,
    installed: false,
  },
  {
    id: "app-kas",
    slug: "kas-rt",
    name: "Transparansi Kas RT",
    description:
      "Ringkasan iuran warga dan pengeluaran kas RT bulanan untuk anggota grup.",
    developerName: "Komunitas Dev Sleman",
    widgetType: "webhook",
    webhookUrl: "https://api.ngijon.desa.id/apps/kas-rt",
    scopes: ["read:group"],
    isFirstParty: false,
    installed: false,
  },
];

const INITIAL_FORUM_POSTS: ForumPost[] = [
  {
    id: "post-1",
    authorName: "Pak Budi",
    authorRt: "RT 03",
    flair: "Kegiatan",
    title: "Voting jadwal kerja bakti bersih saluran irigasi minggu ini",
    body: "Supaya semua warga RT 03 bisa ikut tanpa bentrok acara keluarga, yuk pilih jam mulai yang paling pas.",
    upvotes: 14,
    upvotedByMe: false,
    createdAtLabel: "2 jam lalu",
    createdAtTimestamp: Date.now() - 2 * 3600 * 1000,
    poll: {
      id: "poll-1",
      question: "Jam mulai kerja bakti hari Minggu?",
      options: [
        { id: "opt-1", label: "06.30 WIB (lebih sejuk)", votes: 9 },
        { id: "opt-2", label: "07.30 WIB (setelah sarapan)", votes: 6 },
        { id: "opt-3", label: "Sore pukul 15.30 WIB", votes: 2 },
      ],
    },
  },
  {
    id: "post-2",
    authorName: "Bu Ratna",
    authorRt: "RT 02",
    flair: "UMKM",
    title: "Pre-order tempe mendoan hangat & sayur asem untuk Jumat berkah",
    body: "Open PO sampai Kamis sore ya Bapak/Ibu, bisa antar gratis untuk area Ngijon RT 01-04.",
    upvotes: 8,
    upvotedByMe: false,
    createdAtLabel: "5 jam lalu",
    createdAtTimestamp: Date.now() - 5 * 3600 * 1000,
  },
  {
    id: "post-3",
    authorName: "Mas Dimas",
    authorRt: "RT 03",
    flair: "Keamanan",
    title: "Lampu penerangan jalan di gang selatan pos ronda mati",
    body: "Apakah ada warga yang punya stok lampu LED 15W atau kita patungan beli lewat kas RT?",
    upvotes: 11,
    upvotedByMe: false,
    createdAtLabel: "Kemarin",
    createdAtTimestamp: Date.now() - 20 * 3600 * 1000,
  },
];

const INITIAL_FORUM_COMMENTS: ForumComment[] = [
  {
    id: "cmt-1",
    postId: "post-1",
    authorName: "Andi",
    authorRt: "RT 03",
    body: "Setuju 06.30 WIB Pak, biar sebelum jam 9 sudah selesai dan tidak terlalu panas.",
    createdAtLabel: "1 jam lalu",
  },
  {
    id: "cmt-2",
    postId: "post-3",
    authorName: "Pak Budi",
    authorRt: "RT 03",
    body: "Siap Mas Dimas, nanti malam saya cek bersama petugas ronda dan kita ganti dari kas RT.",
    createdAtLabel: "12 jam lalu",
  },
];

interface AppState {
  isAuthenticated: boolean;
  user: UserProfile;
  stats: PopulationStats;
  announcements: Announcement[];
  needs: NeedItem[];
  conversations: Conversation[];
  messages: ChatMessage[];
  forumPosts: ForumPost[];
  forumComments: ForumComment[];
  groupApps: GroupApp[];
}

interface AuthResult {
  error?: string;
}

interface AppContextValue extends AppState {
  hydrated: boolean;
  backendMode: "supabase" | "offline";
  login: (email: string, password?: string) => Promise<AuthResult>;
  signup: (
    name: string,
    email: string,
    password: string,
    rt: string
  ) => Promise<AuthResult>;
  requestPasswordReset: (email: string) => Promise<AuthResult>;
  logout: () => Promise<void>;
  updateProfile: (patch: Partial<UserProfile>) => Promise<void>;
  refreshStats: () => Promise<void>;
  addNeed: (input: {
    title: string;
    description: string;
    category: NeedCategory;
    urgency: NeedUrgency;
    mapX?: number;
    mapY?: number;
  }) => Promise<NeedItem>;
  offerHelp: (needId: string) => Promise<void>;
  sendMessage: (conversationId: string, text: string) => Promise<void>;
  openOrCreatePrivateChat: (
    personName: string,
    rt: string,
    initialContext?: string
  ) => string;
  markConversationRead: (conversationId: string) => void;
  createForumPost: (input: {
    title: string;
    body: string;
    flair: ForumFlair;
    imageUrl?: string;
    imageFile?: File | null;
    pollQuestion?: string;
    pollOptions?: string[];
  }) => Promise<ForumPost>;
  toggleForumUpvote: (postId: string) => Promise<void>;
  addForumComment: (
    postId: string,
    body: string,
    parentId?: string
  ) => Promise<void>;
  voteForumPoll: (postId: string, optionId: string) => Promise<void>;
  toggleSavePost: (postId: string) => Promise<void>;
  deleteForumPost: (postId: string) => Promise<void>;
  sharePostToGroupChat: (post: ForumPost) => Promise<string | null>;
  toggleGroupApp: (appId: string) => void;
  registerGroupApp: (input: {
    name: string;
    slug: string;
    description: string;
    widgetType: GroupAppWidgetType;
    webhookUrl?: string;
  }) => GroupApp;
}

const AppContext = createContext<AppContextValue | null>(null);

const DEFAULT_STATE: AppState = {
  isAuthenticated: false,
  user: DEFAULT_USER,
  stats: INITIAL_STATS,
  announcements: INITIAL_ANNOUNCEMENTS,
  needs: INITIAL_NEEDS,
  conversations: INITIAL_CONVERSATIONS,
  messages: INITIAL_MESSAGES,
  forumPosts: INITIAL_FORUM_POSTS,
  forumComments: INITIAL_FORUM_COMMENTS,
  groupApps: INITIAL_GROUP_APPS,
};

function formatTimeHHMM(date = new Date(), separator: "." | ":" = "."): string {
  const hh = String(date.getHours()).padStart(2, "0");
  const mm = String(date.getMinutes()).padStart(2, "0");
  return `${hh}${separator}${mm}`;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(DEFAULT_STATE);
  const [hydrated, setHydrated] = useState(false);
  const supabaseEnabled = isSupabaseConfigured();

  const loadSupabaseData = useCallback(async (userId: string) => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    const [
      profileRes,
      statsRes,
      annRes,
      reqRes,
      convRes,
      msgRes,
      postsRes,
      commentsRes,
      pollsRes,
    ] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", userId).maybeSingle(),
      supabase
        .from("population_stats")
        .select("*")
        .order("updated_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
      supabase
        .from("announcements")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase
        .from("requests")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase
        .from("conversations")
        .select("*")
        .order("created_at", { ascending: true }),
      supabase
        .from("messages")
        .select("*")
        .order("created_at", { ascending: true }),
      supabase
        .from("forum_posts")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase
        .from("forum_comments")
        .select("*")
        .order("created_at", { ascending: true }),
      supabase.from("forum_polls").select("*"),
    ]);

    const pollsByPostId = new Map<string, ForumPost["poll"]>();
    for (const p of pollsRes.data ?? []) {
      pollsByPostId.set(p.post_id, {
        id: p.id,
        question: p.question,
        options: Array.isArray(p.options) ? p.options : [],
      });
    }

    setState((prev) => ({
      ...prev,
      isAuthenticated: true,
      user: profileRes.data
        ? {
            id: profileRes.data.id,
            name: profileRes.data.name,
            email: profileRes.data.email,
            rt: profileRes.data.rt,
            rw: profileRes.data.rw,
            desa: profileRes.data.desa,
            kecamatan: profileRes.data.kecamatan,
            kabupaten: profileRes.data.kabupaten,
            phone: profileRes.data.phone ?? "",
            notificationRadiusKm: profileRes.data.notification_radius_km ?? 1,
            helpedCount: profileRes.data.helped_count ?? 0,
            requestsCreatedCount: profileRes.data.requests_created_count ?? 0,
          }
        : prev.user,
      stats: statsRes.data
        ? {
            totalPenduduk: statsRes.data.total_penduduk,
            kepalaKeluarga: statsRes.data.kepala_keluarga,
            lakiLaki: statsRes.data.laki_laki,
            perempuan: statsRes.data.perempuan,
            lastUpdated: formatTimeHHMM(
              new Date(statsRes.data.updated_at),
              "."
            ),
          }
        : prev.stats,
      announcements: annRes.data?.length
        ? annRes.data.map((a) => ({
            id: a.id,
            title: a.title,
            content: a.content,
            author: a.author,
            date: formatTimeHHMM(new Date(a.created_at), "."),
            category: a.category,
            isNew: a.is_new,
          }))
        : prev.announcements,
      needs: reqRes.data?.length
        ? reqRes.data.map((r) => ({
            id: r.id,
            title: r.title,
            description: r.description,
            category: r.category,
            urgency: r.urgency,
            status: r.status,
            requesterName: r.requester_name,
            requesterRt: r.requester_rt,
            distanceMeters: r.distance_meters,
            createdAtLabel: formatTimeHHMM(new Date(r.created_at), "."),
            createdAtTimestamp: new Date(r.created_at).getTime(),
            mapX: r.map_x,
            mapY: r.map_y,
          }))
        : prev.needs,
      conversations: convRes.data?.length
        ? convRes.data.map((c) => ({
            id: c.id,
            type: c.type,
            name: c.name,
            subtitle: c.subtitle,
            initials: c.initials,
            avatarColor: c.avatar_color,
            lastMessage: c.last_message,
            lastTime: c.last_time,
            unreadCount: 0,
          }))
        : prev.conversations,
      messages: msgRes.data?.length
        ? msgRes.data.map((m) => ({
            id: m.id,
            conversationId: m.conversation_id,
            senderName: m.sender_id === userId ? "Anda" : m.sender_name,
            isMe: m.sender_id === userId,
            text: m.text,
            time: formatTimeHHMM(new Date(m.created_at), ":"),
            read: true,
          }))
        : prev.messages,
      forumPosts: postsRes.data?.length
        ? postsRes.data.map((fp) => ({
            id: fp.id,
            authorId: fp.author_id ?? undefined,
            authorName: fp.author_name,
            authorRt: fp.author_rt,
            flair: fp.flair,
            title: fp.title,
            body: fp.body,
            imageUrl: fp.image_url ?? undefined,
            upvotes: fp.upvotes ?? 0,
            createdAtLabel: formatTimeHHMM(new Date(fp.created_at), "."),
            createdAtTimestamp: new Date(fp.created_at).getTime(),
            poll: pollsByPostId.get(fp.id),
          }))
        : prev.forumPosts,
      forumComments: commentsRes.data?.length
        ? commentsRes.data.map((fc) => ({
            id: fc.id,
            postId: fc.post_id,
            parentId: fc.parent_id ?? undefined,
            authorName: fc.author_name,
            authorRt: fc.author_rt,
            body: fc.body,
            createdAtLabel: formatTimeHHMM(new Date(fc.created_at), "."),
          }))
        : prev.forumComments,
    }));
  }, []);

  useEffect(() => {
    if (!supabaseEnabled) {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<AppState>;
          setState((prev) => ({
            ...prev,
            ...parsed,
            user: { ...prev.user, ...(parsed.user ?? {}) },
            stats: { ...prev.stats, ...(parsed.stats ?? {}) },
          }));
        }
      } catch {
        // Ignore corrupted local storage
      } finally {
        setHydrated(true);
      }
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setHydrated(true);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user) {
        loadSupabaseData(data.session.user.id).finally(() => setHydrated(true));
      } else {
        setHydrated(true);
      }
    });

    const { data: authSub } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (session?.user) {
          loadSupabaseData(session.user.id);
        } else {
          setState((prev) => ({ ...prev, isAuthenticated: false }));
        }
      }
    );

    return () => {
      authSub.subscription.unsubscribe();
    };
  }, [supabaseEnabled, loadSupabaseData]);

  useEffect(() => {
    if (!hydrated || supabaseEnabled) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state, hydrated, supabaseEnabled]);

  const login = async (
    email: string,
    password = ""
  ): Promise<AuthResult> => {
    if (supabaseEnabled) {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) return { error: "Supabase client unavailable." };
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) return { error: error.message };
      return {};
    }

    setState((prev) => ({
      ...prev,
      isAuthenticated: true,
      user: {
        ...prev.user,
        email: email.trim() || prev.user.email,
      },
    }));
    return {};
  };

  const signup = async (
    name: string,
    email: string,
    password: string,
    rt: string
  ): Promise<AuthResult> => {
    if (supabaseEnabled) {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) return { error: "Supabase client unavailable." };
      const { error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            name: name.trim(),
            rt: rt.trim() || "RT 03",
          },
        },
      });
      if (error) return { error: error.message };
      return {};
    }

    setState((prev) => ({
      ...prev,
      isAuthenticated: true,
      user: {
        ...prev.user,
        name: name.trim() || "Warga Baru",
        email: email.trim() || "warga@ngijon.desa.id",
        rt: rt.trim() || "RT 03",
        helpedCount: 0,
        requestsCreatedCount: 0,
      },
    }));
    return {};
  };

  const requestPasswordReset = async (email: string): Promise<AuthResult> => {
    if (supabaseEnabled) {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) return { error: "Supabase client unavailable." };
      const { error } = await supabase.auth.resetPasswordForEmail(
        email.trim()
      );
      if (error) return { error: error.message };
    }
    return {};
  };

  const logout = async () => {
    if (supabaseEnabled) {
      const supabase = createSupabaseBrowserClient();
      await supabase?.auth.signOut();
    }
    setState((prev) => ({
      ...prev,
      isAuthenticated: false,
    }));
  };

  const updateProfile = async (patch: Partial<UserProfile>) => {
    if (supabaseEnabled) {
      const supabase = createSupabaseBrowserClient();
      await supabase
        ?.from("profiles")
        .update({
          name: patch.name,
          rt: patch.rt,
          notification_radius_km: patch.notificationRadiusKm,
          updated_at: new Date().toISOString(),
        })
        .eq("id", state.user.id);
    }

    setState((prev) => ({
      ...prev,
      user: { ...prev.user, ...patch },
    }));
  };

  const refreshStats = async () => {
    if (supabaseEnabled) {
      const supabase = createSupabaseBrowserClient();
      const { data } =
        (await supabase
          ?.from("population_stats")
          .select("*")
          .order("updated_at", { ascending: false })
          .limit(1)
          .maybeSingle()) ?? {};
      if (data) {
        setState((prev) => ({
          ...prev,
          stats: {
            totalPenduduk: data.total_penduduk,
            kepalaKeluarga: data.kepala_keluarga,
            lakiLaki: data.laki_laki,
            perempuan: data.perempuan,
            lastUpdated: `Hari ini, ${formatTimeHHMM(
              new Date(data.updated_at),
              "."
            )}`,
          },
        }));
        return;
      }
    }

    const lakiLaki = 225 + Math.floor(Math.random() * 40);
    const perempuan = 230 + Math.floor(Math.random() * 40);
    const totalPenduduk = lakiLaki + perempuan;
    const kepalaKeluarga = Math.round(totalPenduduk / 3.4);

    setState((prev) => ({
      ...prev,
      stats: {
        totalPenduduk,
        kepalaKeluarga,
        lakiLaki,
        perempuan,
        lastUpdated: `Hari ini, ${formatTimeHHMM(new Date(), ".")}`,
      },
    }));
  };

  const addNeed = async (input: {
    title: string;
    description: string;
    category: NeedCategory;
    urgency: NeedUrgency;
    mapX?: number;
    mapY?: number;
  }): Promise<NeedItem> => {
    const shortName = state.user.name.startsWith("Muhammad ")
      ? `M ${state.user.name.slice("Muhammad ".length)}`
      : state.user.name;

    const mapX = input.mapX ?? 28 + Math.floor(Math.random() * 46);
    const mapY = input.mapY ?? 28 + Math.floor(Math.random() * 38);

    let insertedId = `need-${Date.now()}`;

    if (supabaseEnabled) {
      const supabase = createSupabaseBrowserClient();
      const { data } =
        (await supabase
          ?.from("requests")
          .insert({
            requester_id: state.user.id,
            requester_name: shortName,
            requester_rt: state.user.rt,
            title: input.title.trim(),
            description:
              input.description.trim() ||
              "Mohon bantuan warga sekitar jika berkenan.",
            category: input.category,
            urgency: input.urgency,
            distance_meters: 0,
            map_x: mapX,
            map_y: mapY,
          })
          .select("id")
          .single()) ?? {};
      if (data?.id) insertedId = data.id;
    }

    const newNeed: NeedItem = {
      id: insertedId,
      title: input.title.trim(),
      description:
        input.description.trim() ||
        "Mohon bantuan warga sekitar jika berkenan.",
      category: input.category,
      urgency: input.urgency,
      status: "open",
      requesterName: shortName,
      requesterRt: state.user.rt,
      distanceMeters: 0,
      createdAtLabel: "Sekarang",
      createdAtTimestamp: Date.now(),
      mapX,
      mapY,
    };

    setState((prev) => ({
      ...prev,
      needs: [newNeed, ...prev.needs],
      user: {
        ...prev.user,
        requestsCreatedCount: prev.user.requestsCreatedCount + 1,
      },
    }));

    return newNeed;
  };

  const offerHelp = async (needId: string) => {
    const target = state.needs.find((n) => n.id === needId);
    if (!target || target.helpedByMe) return;

    if (supabaseEnabled) {
      const supabase = createSupabaseBrowserClient();
      await supabase?.from("request_responses").insert({
        request_id: needId,
        helper_id: state.user.id,
      });
      await supabase
        ?.from("requests")
        .update({ status: "in_progress" })
        .eq("id", needId);
    }

    setState((prev) => ({
      ...prev,
      needs: prev.needs.map((n) =>
        n.id === needId ? { ...n, status: "in_progress", helpedByMe: true } : n
      ),
      user: {
        ...prev.user,
        helpedCount: prev.user.helpedCount + 1,
      },
    }));
  };

  const sendMessage = async (conversationId: string, text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const now = new Date();
    const hhDotMm = formatTimeHHMM(now, ".");
    const hhColonMm = formatTimeHHMM(now, ":");

    if (supabaseEnabled) {
      const supabase = createSupabaseBrowserClient();
      await supabase?.from("messages").insert({
        conversation_id: conversationId,
        sender_id: state.user.id,
        sender_name: state.user.name,
        text: trimmed,
      });
      await supabase
        ?.from("conversations")
        .update({
          last_message: `Anda: ${trimmed}`,
          last_time: hhDotMm,
        })
        .eq("id", conversationId);
    }

    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      conversationId,
      senderName: "Anda",
      isMe: true,
      text: trimmed,
      time: hhColonMm,
      read: true,
    };

    setState((prev) => ({
      ...prev,
      messages: [...prev.messages, newMsg],
      conversations: prev.conversations.map((c) =>
        c.id === conversationId
          ? {
              ...c,
              lastMessage: `Anda: ${trimmed}`,
              lastTime: hhDotMm,
              unreadCount: 0,
            }
          : c
      ),
    }));
  };

  const openOrCreatePrivateChat = (
    personName: string,
    rt: string,
    initialContext?: string
  ): string => {
    const existing = state.conversations.find(
      (c) =>
        c.type === "private" &&
        c.name.toLowerCase() === personName.toLowerCase()
    );
    if (existing) {
      return existing.id;
    }

    const newId = `conv-${personName.toLowerCase().replace(/\s+/g, "-")}-${Date.now()}`;
    const initials = personName
      .split(" ")
      .map((p) => p[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

    const now = new Date();
    const hhDotMm = formatTimeHHMM(now, ".");
    const hhColonMm = formatTimeHHMM(now, ":");

    const newConv: Conversation = {
      id: newId,
      type: "private",
      name: personName,
      subtitle: rt,
      initials,
      avatarColor: "from-emerald-600 to-teal-600",
      lastMessage: initialContext
        ? `Terkait: ${initialContext}`
        : `Mulai percakapan dengan ${personName}`,
      lastTime: hhDotMm,
      unreadCount: 0,
    };

    const seedMessages: ChatMessage[] = initialContext
      ? [
          {
            id: `msg-${Date.now()}`,
            conversationId: newId,
            senderName: personName,
            isMe: false,
            text: `Halo Mas, terima kasih sudah melihat kebutuhan "${initialContext}".`,
            time: hhColonMm,
            read: true,
          },
        ]
      : [];

    setState((prev) => ({
      ...prev,
      conversations: [...prev.conversations, newConv],
      messages: [...prev.messages, ...seedMessages],
    }));

    return newId;
  };

  const markConversationRead = useCallback((conversationId: string) => {
    setState((prev) => ({
      ...prev,
      conversations: prev.conversations.map((c) =>
        c.id === conversationId ? { ...c, unreadCount: 0 } : c
      ),
    }));
  }, []);

  const createForumPost = async (input: {
    title: string;
    body: string;
    flair: ForumFlair;
    imageUrl?: string;
    imageFile?: File | null;
    pollQuestion?: string;
    pollOptions?: string[];
  }): Promise<ForumPost> => {
    const validOptions = (input.pollOptions ?? [])
      .map((o) => o.trim())
      .filter(Boolean);
    const hasPoll = Boolean(
      input.pollQuestion?.trim() && validOptions.length >= 2
    );

    let resolvedImageUrl = input.imageUrl;
    let insertedPostId = `post-${Date.now()}`;
    let insertedPollId = `poll-${Date.now()}`;

    if (supabaseEnabled) {
      const supabase = createSupabaseBrowserClient();
      if (supabase && input.imageFile) {
        const ext = input.imageFile.name.split(".").pop() || "jpg";
        const filePath = `${state.user.id}/${Date.now()}.${ext}`;
        const { error: uploadErr } = await supabase.storage
          .from("forum-media")
          .upload(filePath, input.imageFile, { upsert: true });
        if (!uploadErr) {
          const { data: pub } = supabase.storage
            .from("forum-media")
            .getPublicUrl(filePath);
          resolvedImageUrl = pub.publicUrl;
        }
      }

      const { data: postRow } =
        (await supabase
          ?.from("forum_posts")
          .insert({
            author_id: state.user.id,
            author_name: state.user.name,
            author_rt: state.user.rt,
            flair: input.flair,
            title: input.title.trim(),
            body: input.body.trim(),
            image_url: resolvedImageUrl ?? null,
            upvotes: 1,
          })
          .select("id")
          .single()) ?? {};

      if (postRow?.id) {
        insertedPostId = postRow.id;
        if (hasPoll) {
          const { data: pollRow } =
            (await supabase
              ?.from("forum_polls")
              .insert({
                post_id: insertedPostId,
                question: input.pollQuestion!.trim(),
                options: validOptions.map((label, idx) => ({
                  id: `opt-${Date.now()}-${idx}`,
                  label,
                  votes: 0,
                })),
              })
              .select("id")
              .single()) ?? {};
          if (pollRow?.id) insertedPollId = pollRow.id;
        }
      }
    }

    const newPost: ForumPost = {
      id: insertedPostId,
      authorId: state.user.id,
      authorName: state.user.name,
      authorRt: state.user.rt,
      flair: input.flair,
      title: input.title.trim(),
      body: input.body.trim(),
      imageUrl: resolvedImageUrl,
      upvotes: 1,
      upvotedByMe: true,
      createdAtLabel: "Baru saja",
      createdAtTimestamp: Date.now(),
      poll: hasPoll
        ? {
            id: insertedPollId,
            question: input.pollQuestion!.trim(),
            options: validOptions.map((label, idx) => ({
              id: `opt-${Date.now()}-${idx}`,
              label,
              votes: 0,
            })),
          }
        : undefined,
    };

    setState((prev) => ({
      ...prev,
      forumPosts: [newPost, ...prev.forumPosts],
    }));

    return newPost;
  };

  const toggleForumUpvote = async (postId: string) => {
    const target = state.forumPosts.find((p) => p.id === postId);
    if (!target) return;
    const nextUpvoted = !target.upvotedByMe;

    if (supabaseEnabled) {
      const supabase = createSupabaseBrowserClient();
      if (nextUpvoted) {
        await supabase
          ?.from("forum_post_votes")
          .insert({ post_id: postId, user_id: state.user.id });
      } else {
        await supabase
          ?.from("forum_post_votes")
          .delete()
          .eq("post_id", postId)
          .eq("user_id", state.user.id);
      }
    }

    setState((prev) => ({
      ...prev,
      forumPosts: prev.forumPosts.map((p) => {
        if (p.id !== postId) return p;
        return {
          ...p,
          upvotedByMe: nextUpvoted,
          upvotes: Math.max(0, p.upvotes + (nextUpvoted ? 1 : -1)),
        };
      }),
    }));
  };

  const addForumComment = async (
    postId: string,
    body: string,
    parentId?: string
  ) => {
    const trimmed = body.trim();
    if (!trimmed) return;

    let commentId = `cmt-${Date.now()}`;
    if (supabaseEnabled) {
      const supabase = createSupabaseBrowserClient();
      const { data } =
        (await supabase
          ?.from("forum_comments")
          .insert({
            post_id: postId,
            parent_id: parentId ?? null,
            author_id: state.user.id,
            author_name: state.user.name,
            author_rt: state.user.rt,
            body: trimmed,
          })
          .select("id")
          .single()) ?? {};
      if (data?.id) commentId = data.id;
    }

    const newComment: ForumComment = {
      id: commentId,
      postId,
      parentId,
      authorName: state.user.name,
      authorRt: state.user.rt,
      body: trimmed,
      createdAtLabel: "Baru saja",
    };
    setState((prev) => ({
      ...prev,
      forumComments: [...prev.forumComments, newComment],
    }));
  };

  const voteForumPoll = async (postId: string, optionId: string) => {
    const target = state.forumPosts.find((p) => p.id === postId);
    if (!target?.poll || target.poll.votedOptionId === optionId) return;

    if (supabaseEnabled) {
      const supabase = createSupabaseBrowserClient();
      await supabase?.from("forum_poll_votes").upsert({
        poll_id: target.poll.id,
        user_id: state.user.id,
        option_id: optionId,
      });
    }

    setState((prev) => ({
      ...prev,
      forumPosts: prev.forumPosts.map((p) => {
        if (p.id !== postId || !p.poll) return p;
        const prevChoice = p.poll.votedOptionId;
        if (prevChoice === optionId) return p;
        return {
          ...p,
          poll: {
            ...p.poll,
            votedOptionId: optionId,
            options: p.poll.options.map((opt) => {
              if (opt.id === optionId) return { ...opt, votes: opt.votes + 1 };
              if (opt.id === prevChoice)
                return { ...opt, votes: Math.max(0, opt.votes - 1) };
              return opt;
            }),
          },
        };
      }),
    }));
  };

  const toggleSavePost = async (postId: string) => {
    const target = state.forumPosts.find((p) => p.id === postId);
    if (!target) return;
    const nextSaved = !target.savedByMe;

    if (supabaseEnabled) {
      const supabase = createSupabaseBrowserClient();
      if (nextSaved) {
        await supabase
          ?.from("forum_saved_posts")
          .insert({ post_id: postId, user_id: state.user.id });
      } else {
        await supabase
          ?.from("forum_saved_posts")
          .delete()
          .eq("post_id", postId)
          .eq("user_id", state.user.id);
      }
    }

    setState((prev) => ({
      ...prev,
      forumPosts: prev.forumPosts.map((p) =>
        p.id === postId ? { ...p, savedByMe: nextSaved } : p
      ),
    }));
  };

  const deleteForumPost = async (postId: string) => {
    if (supabaseEnabled) {
      const supabase = createSupabaseBrowserClient();
      await supabase?.from("forum_posts").delete().eq("id", postId);
    }

    setState((prev) => ({
      ...prev,
      forumPosts: prev.forumPosts.filter((p) => p.id !== postId),
      forumComments: prev.forumComments.filter((c) => c.postId !== postId),
    }));
  };

  const sharePostToGroupChat = async (
    post: ForumPost
  ): Promise<string | null> => {
    const groupConv = state.conversations.find((c) => c.type === "group");
    if (!groupConv) return null;
    await sendMessage(
      groupConv.id,
      `[Forum · ${post.flair}] ${post.title} — oleh ${post.authorName} (${post.authorRt})`
    );
    return groupConv.id;
  };

  const toggleGroupApp = (appId: string) => {
    setState((prev) => ({
      ...prev,
      groupApps: prev.groupApps.map((app) =>
        app.id === appId ? { ...app, installed: !app.installed } : app
      ),
    }));
  };

  const registerGroupApp = (input: {
    name: string;
    slug: string;
    description: string;
    widgetType: GroupAppWidgetType;
    webhookUrl?: string;
  }): GroupApp => {
    const cleanSlug =
      input.slug
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, "-") || `app-${Date.now()}`;
    const newApp: GroupApp = {
      id: `app-${Date.now()}`,
      slug: cleanSlug,
      name: input.name.trim(),
      description:
        input.description.trim() || "Aplikasi komunitas buatan developer warga.",
      developerName: state.user.name,
      widgetType: input.widgetType,
      webhookUrl: input.webhookUrl?.trim() || undefined,
      scopes: ["read:group", "write:widgets"],
      isFirstParty: false,
      installed: true,
    };

    setState((prev) => ({
      ...prev,
      groupApps: [newApp, ...prev.groupApps],
    }));

    return newApp;
  };

  return (
    <AppContext.Provider
      value={{
        ...state,
        hydrated,
        backendMode: supabaseEnabled ? "supabase" : "offline",
        login,
        signup,
        requestPasswordReset,
        logout,
        updateProfile,
        refreshStats,
        addNeed,
        offerHelp,
        sendMessage,
        openOrCreatePrivateChat,
        markConversationRead,
        createForumPost,
        toggleForumUpvote,
        addForumComment,
        voteForumPoll,
        toggleSavePost,
        deleteForumPost,
        sharePostToGroupChat,
        toggleGroupApp,
        registerGroupApp,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppStore() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useAppStore must be used within AppProvider");
  }
  return ctx;
}
