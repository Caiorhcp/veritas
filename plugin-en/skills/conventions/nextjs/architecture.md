# Architecture

1. STRUCTURE: Follow the App Router pattern (`src/app/`). Clearly separate `components/`, `lib/` and `hooks/` outside the `app/` folder so routing is not polluted. In the `components/` folder, follow the ATOMIC DESIGN pattern strictly: `atoms` (buttons, inputs, labels, icons — componentize everything, sizes included), `molecules`, `organisms`, `templates`. This structure works as one large design library.
2. ENTRY POINTS: Make sure the files Next.js requires exist (e.g. `layout.tsx`, `page.tsx`).
3. API ROUTING: If you create API endpoints, use the `src/app/api/` folder (Route Handlers).
4. DEPENDENCIES: Include common dependencies of the React/Next ecosystem (e.g. `lucide-react` for icons, `clsx`, `tailwind-merge`).
