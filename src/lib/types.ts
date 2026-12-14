export type NeedCategory = "Transport" | "Alat" | "Makanan" | "Lainnya";
export type NeedUrgency = "Mendesak" | "Normal";
export type NeedStatus = "open" | "in_progress" | "completed";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  rt: string;
  rw: string;
  desa: string;
  kecamatan: string;
  kabupaten: string;
  phone: string;
  notificationRadiusKm: number;
  helpedCount: number;
  requestsCreatedCount: number;
}

export interface PopulationStats {
  totalPenduduk: number;
  kepalaKeluarga: number;
  lakiLaki: number;
  perempuan: number;
  lastUpdated: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  author: string;
  date: string;
  category: "Kegiatan" | "Kesehatan" | "Administrasi";
  isNew?: boolean;
}

export interface NeedItem {
  id: string;
  title: string;
  description: string;
  category: NeedCategory;
  urgency: NeedUrgency;
  status: NeedStatus;
  requesterName: string;
  requesterRt: string;
  distanceMeters: number;
  createdAtLabel: string;
  createdAtTimestamp: number;
  mapX: number; // percentage 10-90
  mapY: number; // percentage 20-75
  helpedByMe?: boolean;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderName: string;
  isMe: boolean;
  text: string;
  time: string;
  read: boolean;
}

export interface Conversation {
  id: string;
  type: "group" | "private";
  name: string;
  subtitle: string;
  initials: string;
  avatarColor: string;
  lastMessage: string;
  lastTime: string;
  unreadCount: number;
}

export type ForumFlair =
  | "Aspirasi RT"
  | "UMKM"
  | "Keamanan"
  | "Tanya Warga"
  | "Kegiatan";

export interface ForumPollOption {
  id: string;
  label: string;
  votes: number;
}

export interface ForumPoll {
  id: string;
  question: string;
  options: ForumPollOption[];
  votedOptionId?: string;
}

export interface ForumComment {
  id: string;
  postId: string;
  parentId?: string;
  authorName: string;
  authorRt: string;
  body: string;
  createdAtLabel: string;
}

export interface ForumPost {
  id: string;
  authorId?: string;
  authorName: string;
  authorRt: string;
  flair: ForumFlair;
  title: string;
  body: string;
  imageUrl?: string;
  upvotes: number;
  upvotedByMe?: boolean;
  savedByMe?: boolean;
  createdAtLabel: string;
  createdAtTimestamp: number;
  poll?: ForumPoll;
}

export type GroupAppWidgetType = "poll" | "checklist" | "webhook";

export interface GroupApp {
  id: string;
  slug: string;
  name: string;
  description: string;
  developerName: string;
  widgetType: GroupAppWidgetType;
  webhookUrl?: string;
  scopes: string[];
  isFirstParty: boolean;
  installed: boolean;
}
