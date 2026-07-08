# Security

## Reporting vulnerabilities

If you discover a security issue, please **do not** open a public GitHub issue. Email the maintainer privately with a description and reproduction steps.

## Architecture

- **Authentication**: Better Auth via Convex (`@convex-dev/better-auth`)
- **Secrets at rest**: AES-256-GCM, key stored as `ENCRYPTION_KEY` in Convex environment variables (never in source control)
- **Authorization**: Role-based access on teams (owner / editor / viewer) and project-scoped checks on every query and mutation

## Pre-launch audit (2026-07-07)

### Passed

| Area                        | Status                                                                                        |
| --------------------------- | --------------------------------------------------------------------------------------------- |
| No secrets in git history   | `.env` / `.env.local` files are gitignored; initial commit contains no credentials            |
| Auth on sensitive endpoints | All vault queries/mutations call `requireAuth()`                                              |
| Project access control      | `requireProjectAccess()` enforced before reading or writing secrets                           |
| Team RBAC                   | Role hierarchy enforced in `lib/access.ts`                                                    |
| Encryption                  | Secrets stored as AES-GCM ciphertext; plaintext only decrypted server-side after auth         |
| Convex env isolation        | `BETTER_AUTH_SECRET`, `ENCRYPTION_KEY`, `SITE_URL` live in Convex deployment env, not in repo |

### Known limitations (acceptable for early launch)

| Risk                         | Severity        | Notes                                                                                                                    |
| ---------------------------- | --------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Email verification disabled  | Medium          | `requireEmailVerification: false` in `convex/auth.ts`. Enable before production if email ownership matters.              |
| Team invites by user ID      | Medium          | `inviteMember` accepts a raw Better Auth user ID, not an email invite flow. Typos or wrong IDs grant access immediately. |
| Viewers can read all secrets | Low (by design) | Viewers have read access to every secret in projects they can access.                                                    |
| No audit log                 | Low             | Secret reads/writes are not logged separately from Convex defaults.                                                      |
| No app-level rate limiting   | Low             | Relies on Convex and Better Auth platform limits.                                                                        |

### Required secrets (never commit these)

**Convex deployment** (`npx convex env set`):

```
BETTER_AUTH_SECRET   # openssl rand -base64 32
SITE_URL             # Must match VITE_SITE_URL exactly
ENCRYPTION_KEY       # openssl rand -hex 32
```

**Vercel / local** (`apps/web/.env`):

```
VITE_CONVEX_URL
VITE_CONVEX_SITE_URL
VITE_SITE_URL
```

## Recommendations before production

1. Enable email verification in Better Auth
2. Replace user-ID invites with email-based invite tokens
3. Add audit logging for secret exports and bulk imports
4. Rotate `ENCRYPTION_KEY` only with a migration plan (existing ciphertext becomes unreadable)
5. Set up Convex production deployment with separate secrets from dev
