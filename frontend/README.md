# Model Marketplace frontend (Next.js)

    npm install
    npm run dev

Open http://localhost:3000

## Pages
- `/`          login portal (design only, not connected to a backend yet)
- `/admin`     admin panel (7 tabs, fake data kept in memory)
- `/accueil`   user home (add `?user=1` to `6` to preview another user)

## Folders
    src/app/                routes + globals.css (colors, fonts, base styles for all 3 pages)
    src/components/
      ui/                   shared pieces: Brand, BrandMark, Pill, Avatar, DataTable, PageHeader, icons, styles.ts
      login/                Login, LatticeBackground, InfoDialogs, icons, login.css
      admin/                AdminPanel (shell), Sidebar, SearchInput, useAdminData (state + actions)
      admin/tabs/           DashboardTab (+ charts), UsersTab, AccessTab, CatalogueTab, ActiveUsersTab, LogsTab
      user/                 UserHome, SolutionCard, HeroDecoration
    src/lib/                types.ts, data.ts (fake data), nav.ts, utils.ts

## Design rules (so the pages keep matching)
- Colors and fonts live in `@theme` in `src/app/globals.css` (`brand-50` to `brand-900`, `ink`, `muted`, `line`; Source Serif 4 for titles, IBM Plex Sans for text).
- Cards, buttons and inputs use the class strings in `src/components/ui/styles.ts`.
- The login page keeps its own stylesheet (`login.css`), limited to the login page.
