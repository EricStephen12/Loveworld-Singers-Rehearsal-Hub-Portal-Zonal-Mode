# Loveworld Singers Rehearsal Hub — Web Portal

Next.js 15 web application and administration console for Loveworld Singers Rehearsal Hub.

## Stack
- **Framework**: Next.js 15 (App Router, Turbopack), React 19, TypeScript
- **Styling**: Tailwind CSS 4, Lucide Icons, Framer Motion
- **State Management**: Zustand (`authStore`, `zoneStore`, `liveSongStore`, `masterLibraryStore`, `praiseNightStore`)
- **Backend**: `rehearsalhub-api` (REST + WebSocket)

## Project Structure
```text
src/
  app/
    admin/       # Web administration console (role & adminScreens guarded)
    home/        # Singer home dashboard
    pages/       # Rehearsals, Praise Nights, Profile, Calendar, Groups, Support, Submit Song
  components/
    admin/       # Admin sidebar, sections, modals, Master Library, Attendance, Geofence
    edit-song/   # Song metadata, notation, conductor guide, and stem editors
    members/     # Modular member directory modals, profile drawer, and access passes
    song-detail/ # Lyrics, solfa/conductor guide, audio playback, and history tabs
  config/        # Roles, zones, and navigation menus
  hooks/         # Auth, zone, feature access, admin data, and realtime hooks
  lib/           # API client (`api-client.ts`) and utilities
  stores/        # Client Zustand stores
  types/         # Canonical domain models (`domain.ts`, `master-library.ts`)
  utils/         # Document preview, media helpers, caching, and admin section mapping
```

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure `.env.local` with `NEXT_PUBLIC_BACKEND_URL`.
3. Run development server:
   ```bash
   npm run dev:fast
   ```

## Scripts
- `npm run dev:fast` — Start Next.js dev server with Turbopack on port 3000
- `npm run build` — Build production bundle
- `npm run type-check` — Run TypeScript compiler check (`tsc --noEmit`)
- `npm run lint` — Run ESLint
- `npm test` — Run Vitest test suite

