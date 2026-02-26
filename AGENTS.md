# AGENTS.md

## Cursor Cloud specific instructions

This is a single Next.js 15 app (not a monorepo). Standard commands are in `package.json` scripts and `README.md`.

### Quick reference

| Action | Command |
|--------|---------|
| Install deps | `npm install` |
| Dev server | `npm run dev` (port 3000) |
| Lint | `npm run lint` |
| Build | `npm run build` |

### Non-obvious notes

- **ESLint config**: The repo ships without an `.eslintrc.json`. One must exist (e.g. `{"extends":"next/core-web-vitals"}`) for `npm run lint` to run non-interactively. The update script handles this.
- **Supabase is optional**: The app falls back to `localStorage` when `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` are not set. No database setup is needed to run and test locally.
- **No Docker or containers**: Everything runs directly via Node.js/npm.
- **No automated test suite**: The project has lint only — there is no `test` script or test framework configured.
