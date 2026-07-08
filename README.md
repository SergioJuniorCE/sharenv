# sharenv

Team `.env` vault — store, share, and export environment variables per project with role-based access.

Built with [Better-T-Stack](https://github.com/AmanVarshney01/create-better-t-stack): TanStack Start, Convex, Better Auth, and shadcn/ui.

## Features

- **Project vaults** — personal or team-scoped projects with dev / staging / production environments
- **Encrypted secrets** — AES-256-GCM at rest via Convex
- **Role-based access** — owner, editor, viewer roles for team projects
- **`.env` native** — paste, merge, copy, or download `.env` files
- **Better Auth** — email/password sign-in via Convex

## Getting Started

```bash
pnpm install
pnpm dev:setup    # configure Convex (first time)
cp apps/web/.env.example apps/web/.env   # then fill in your values
pnpm dev
```

Open [http://localhost:3001](http://localhost:3001).

## Environment variables

### Web app (`apps/web/.env`)

```bash
VITE_CONVEX_URL=https://your-deployment.convex.cloud
VITE_CONVEX_SITE_URL=https://your-deployment.convex.site
VITE_SITE_URL=http://localhost:3001
```

### Convex deployment

```bash
npx convex env set BETTER_AUTH_SECRET "$(openssl rand -base64 32)"
npx convex env set ENCRYPTION_KEY "$(openssl rand -hex 32)"
npx convex env set SITE_URL http://localhost:3001
```

`SITE_URL` must match `VITE_SITE_URL` exactly.

See [SECURITY.md](./SECURITY.md) for the full secrets checklist and audit notes.

## Deployment (Vercel)

```bash
pnpm deploy:setup          # link Vercel project
pnpm env:preview           # sync env vars (after editing apps/web/.env)
pnpm deploy                # preview deploy
```

Update both `VITE_SITE_URL` (Vercel) and `SITE_URL` (Convex) to your deployed URL.

## Scripts

| Command            | Description        |
| ------------------ | ------------------ |
| `pnpm dev`         | Start Convex + web |
| `pnpm dev:web`     | Web only           |
| `pnpm dev:server`  | Convex only        |
| `pnpm build`       | Build all apps     |
| `pnpm check`       | Lint + format      |
| `pnpm deploy:prod` | Production deploy  |

## Project structure

```
sharenv/
├── apps/web/              # TanStack Start frontend
├── packages/backend/      # Convex functions + schema
├── packages/ui/           # Shared shadcn/ui components
└── packages/env/          # Validated env vars
```
