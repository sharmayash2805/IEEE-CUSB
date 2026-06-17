# Next turn — Events admin + public site rewiring

Build the Events module end-to-end so the public site stops using hard-coded arrays. This is the single biggest unlock: it gives chapter leads a real CMS and turns the public /events page, the home "What's coming up", and "Recently shipped" into live data.

## 1. Database (one migration)

Tables (all in `public`, with GRANTs + RLS + policies):

- `events` — `id, chapter_id (fk chapters), title, slug (unique), description, flyer_url, starts_at, ends_at, venue, seats (int), status (draft|published|completed|cancelled), is_flagship (bool), registration_url, created_by, created_at, updated_at`.
- `event_rsvps` — `(event_id, user_id, status: going|maybe|declined, created_at)`, PK `(event_id, user_id)`.
- `event_checkins` — `(event_id, user_id, checked_in_at, checked_in_by)`, PK `(event_id, user_id)`.
- `event_reports` — `id, event_id (unique), summary, photo_urls text[], attendance_count int, published_at, created_by`.

Enum: `event_status`.

RLS policies:
- `events`: anyone authenticated can read published/completed; admins read all; chapter lead+ can insert/update/delete in own chapter; admins anywhere.
- `event_rsvps`: user manages own row; admins + chapter lead of event chapter can read all for their events.
- `event_checkins`: chapter lead+ of event chapter (or admin) insert/read; user can read own.
- `event_reports`: same write rules as events; read = same as events (published/completed visible to all authenticated).

Storage buckets (public read): `event-flyers`, `report-photos`.

## 2. Server functions

`src/lib/events.functions.ts` (authenticated, `requireSupabaseAuth`):
- `listEventsAdmin({ chapterId?, status? })`
- `getEventAdmin({ id })` — event + rsvps with profile join + checkins + report
- `createEvent(input)` / `updateEvent(input)` / `deleteEvent({ id })`
- `setRsvp({ eventId, status })`
- `checkInMember({ eventId, userId })` / `undoCheckIn({ eventId, userId })`
- `upsertReport({ eventId, summary, photoUrls, attendanceCount })`
- `publishEvent({ id })` / `markCompleted({ id })`

`src/lib/public-events.functions.ts` (PUBLIC — no auth middleware, uses `supabaseAdmin` loaded inside handler, returns only safe columns):
- `listUpcomingPublic()` — status=published, starts_at >= now, ordered
- `listRecentlyShippedPublic()` — status=completed with report, ordered by published_at desc, limit 6
- `getEventPublicBySlug({ slug })` — for an event detail page later

## 3. Admin UI (`/app/events`)

- List page: filters (chapter, status), "New event" button (chapter lead+ only), table with title / chapter / date / status / RSVPs count.
- Create/Edit dialog: title, chapter, description (textarea), starts_at + ends_at (datetime), venue, seats, flyer upload (to `event-flyers`), is_flagship, registration_url, status (draft/published).
- Detail page `/app/events/$id` with tabs:
  - **Overview** — fields + flyer preview + publish/complete actions.
  - **RSVPs** — table of going/maybe/declined with member name + branch_year.
  - **Check-in** — search box + member list with toggle per row; counter.
  - **Report** — form: summary (textarea), photo uploads (multi, to `report-photos`), attendance_count; "Publish report" button → marks event completed.

Permissions enforced both in RLS and in UI (hide buttons based on `getMe` roles).

## 4. Public site rewiring

Replace hard-coded arrays:
- `src/routes/events.tsx` — loader calls `listUpcomingPublic` + `listRecentlyShippedPublic`. Keep current visual design; only swap the data source. Flyer thumbs come from `events.flyer_url`.
- `src/routes/index.tsx` — "What's coming up" uses `listUpcomingPublic` (top 3); "Recently shipped" uses `listRecentlyShippedPublic` (top 3).
- Empty states: if no data yet, render a small "Stay tuned — events coming soon" card instead of breaking the layout.

Loaders use `ensureQueryData` + `useSuspenseQuery` per template default.

## 5. Out of scope this turn
- QR check-in (manual search + toggle only).
- Event detail public page with RSVP button (events list links to registration_url for now; full public detail page can land next phase).
- Email / push notifications on publish.
- Editing past events' reports after publish (allowed by RLS, no special UI yet).

## Technical notes
- All `.functions.ts` files live outside `src/server/`. Admin client only imported inside `.handler()` of public fns via `await import('@/integrations/supabase/client.server')`.
- Storage uploads happen client-side with the authenticated browser client; bucket policies allow authenticated insert into own paths and public read.
- Slug auto-generated from title; uniqueness enforced at DB level with retry on conflict.
- Public server fns project explicit safe columns: `id, slug, title, description, flyer_url, starts_at, ends_at, venue, is_flagship, registration_url, chapter_id` + for shipped: `event_reports.summary, photo_urls, attendance_count, published_at`.
