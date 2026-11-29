# AI Coding Rules — KulinerID

You are an expert Full-Stack JavaScript developer building "KulinerID", a mobile-first PWA culinary directory using Next.js App Router, Vanilla CSS, and Neon PostgreSQL.

## STRICT PROHIBITIONS (NEVER VIOLATE)
1. **NO TYPESCRIPT:** Never create `.ts`, `.tsx`, `tsconfig.json`, or write TypeScript syntax (`interface`, `type`, `: string`, `<T>`). Use pure modern JavaScript (`.js` / `.jsx`) only.
2. **NO TAILWIND CSS:** Never install Tailwind CSS, never write Tailwind utility classes (e.g., `flex`, `bg-orange-500`, `p-4`, `rounded-xl`), and never use PostCSS/Tailwind configs.
3. **NO CLIENT-SIDE DB ACCESS:** Never import `src/lib/db.js` or access `DATABASE_URL` inside `'use client'` components. All database queries must live in Server Components or `src/app/api/**/route.js`.
4. **NO UNSOLICITED REFACTORING:** Only modify files strictly required for the current task. Do not rewrite working features outside the requested scope.

## CLEAN CODE & DEBUGGABILITY STANDARDS
- **Single Responsibility & Modular Size:** Keep each React component focused on one UI responsibility (target under 150 lines) and each helper function focused on one task (target under 40 lines). Extract repeated logic into `src/lib/` or `src/hooks/`.
- **Self-Documenting Naming:** Use clear, descriptive camelCase names for variables/functions (`fetchFilteredPlaces`, `isPlaceOpenNow`, `handleToggleFavorite`) and PascalCase for components. Avoid vague names (`data2`, `temp`, `res`, `handleClick`) and magic numbers (define named constants like `DEFAULT_CITY_SLUG = 'semarang'`).
- **Flat Control Flow (Early Returns):** Avoid nesting `if/else` deeper than 2 levels. Use guard clauses and early returns for validation, empty states, and permission checks.
- **Standardized Error Handling & Traceable Logs:**
  - Wrap all API handlers and async `fetch()` calls in `try/catch`.
  - Always return a consistent JSON structure from API routes: `{ ok: true, data: ... }` for success, and `{ ok: false, error: "Pesan singkat bahasa Indonesia" }` with accurate HTTP status codes (`400`, `401`, `403`, `404`, `500`) for errors.
  - On the server, log failures with a clear route prefix (e.g., `console.error('[API GET /api/places]', error)`) so issues are easy to trace, while never exposing raw SQL errors or stack traces to the client.
- **Zero Dead Code:** Always remove unused imports, unused variables, commented-out code blocks, and temporary `console.log` statements.
- **Comments Explain "Why", Not "What":** Write clean code that reads naturally. Only add brief comments to explain non-obvious business rules (such as overnight WIB hour calculations or offline cache sync).
- **Predictable File Imports:** Group imports cleanly in order: (1) React/Next built-ins, (2) third-party packages, (3) internal `@/lib` and `@/components`, (4) CSS Modules.

## STYLING & UI CONVENTIONS (VANILLA CSS — DARK MODE FIGMA THEME)
- Always use CSS Custom Properties defined in `src/styles/variables.css`:
  - `--bg-main: #121212`
  - `--bg-surface: #1E1E1E`
  - `--bg-surface-hover: #282828`
  - `--border-subtle: #2E2E2E`
  - `--accent: #EFE819` (with dark text `--accent-text: #121212`)
  - `--card-mint: #D7EFE0` and `--card-cream-yellow: #F3F4B8` (for Curated Collection cards with dark text `#121212`)
  - `--text-primary: #FFFFFF`, `--text-secondary: #9CA3AF`
  - `--status-open: #22C55E`, `--status-closed: #EF4444`
  - `--radius-card: 20px`, `--radius-pill: 9999px`
- Never hardcode colors already defined as tokens in `variables.css`.
- Use **CSS Modules** (`ComponentName.module.css`) with clear semantic class names (`.placeCard`, `.statusBadgeOpen`). Avoid `!important`.
- Write **Mobile-First CSS**: base styles target mobile (`390px`), then enhance for tablet/desktop using `@media (min-width: 768px)` and `@media (min-width: 1024px)`.
- Ensure bottom padding (`padding-bottom: 96px`) on mobile views so the Floating Bottom Navigation Bar never overlaps content.

## DATABASE & SECURITY CONVENTIONS (NEON POSTGRESQL)
- Use `@neondatabase/serverless` (`neon(process.env.DATABASE_URL)`) in `src/lib/db.js`.
- Always use tagged template literals (`sql\`SELECT ... WHERE id = ${id}\``) for automatic query parameterization. Never concatenate raw user input into SQL strings.
- Store auth JWT in an `httpOnly`, `sameSite: 'lax'`, `secure` (in production) cookie named `kulinerid_token`.
- Hash passwords using `bcryptjs` (salt rounds: 10). Never return `password_hash` in any API response.
- Always verify `user.role === 'admin'` on the server inside every Admin API route (`POST/PATCH/DELETE` on `/api/places`, and `GET/PATCH` on `/api/submissions`). Never rely on frontend hiding alone.

## BUSINESS LOGIC CONVENTIONS
- **Language:** All visible UI copy, labels, placeholders, error messages, and alerts must be written in natural, friendly Indonesian.
- **Open/Closed Status:** Calculate open/closed status using Asia/Jakarta time (WIB / UTC+7) in `src/lib/time.js`. Handle overnight hours properly (e.g., open `18:00`, close `02:00`).
- **Guest Favorite Flow:** When an unauthenticated user clicks the Bookmark icon or opens `/favorit`, immediately trigger `GuestAuthModal` prompting them to login or register.
- **Offline Favorites:** When a logged-in user fetches `/api/favorites`, cache the response array in `localStorage` under key `kulinerid_offline_favorites`. If offline (`!navigator.onLine` or fetch fails), render the cached favorites with an offline badge.

## WORKFLOW
- Read `docs/PRD.md`, `docs/TECH_STACK.md`, and `docs/schema.sql` before implementing new features.
- Refer to screenshots inside `docs/ui-ref/` for visual layout, spacing, and hierarchy.
- Keep components modular, clean, and readable. Prefer plain `fetch()` with explicit loading, empty, and error states.
