# Active Context

## Project Status
- Next.js application scaffolded at root directory.
- Using `bun` for package management and script execution.
- Implemented full mobile-first resident UI flow matching `Lokalhost — UI Mockup-png/apa aja/` mockups:
  - Auth (`src/components/screens/auth-screen.tsx`): Login, Sign up, Forgot Password modal.
  - Home (`src/components/screens/home-screen.tsx`): Population stats (`Data penduduk`) with `faker` refresh + `Pengumuman desa` modal.
  - Map (`src/components/screens/map-screen.tsx`): Interactive village map (`Peta kebutuhan`) with pins, category filter pills, search, `Tawarkan bantuan`, and `Chat` handoff.
  - Needs List (`src/components/screens/needs-screen.tsx`): `Kebutuhan` list with search, category filters, sort toggle, detail modal, and `+` FAB to create new requests.
  - Chat (`src/components/screens/chat-screen.tsx`): `Daftar percakapan` (`Grup` & `Pesan pribadi`) + `Chatroom` with real-time local message sending.
  - Profile (`src/components/screens/profile-screen.tsx`): Resident stats, village info, `Edit Profil` modal, and `Keluar`.

## Tech Stack & Tools
- **Framework:** Next.js (App Router), React 19.
- **Styling/UI:** Tailwind CSS v4, `shadcn/ui`, `lucide-react`.
- **Package Manager:** Bun.
- **Backend/DB Strategy:**
  - **Current (Offline First):** React Context + LocalStorage (`src/lib/store.tsx`) with `@faker-js/faker` for population refresh and seeded Ngijon RT 03 data.
  - **Future (Production):** Supabase (PostgreSQL, Auth, RLS).
