# SetReel

**One match. Every athlete's moment.**

SetReel is a dependency-free product prototype for a volleyball club workflow: upload one match, review deterministic simulated moments for the full roster, and give each family a coach-ready recruiting page.

## What this repository is

This self-contained static web app validates the complete club-to-family workflow without uploading media, creating accounts, or storing information on a server.

- Fictional club, staff, athletes, opponents, and contact information
- Simulated court-diagram clips rather than footage or synthetic people
- Browser-local demo state with a visible reset control
- Public-share snapshots encoded in the URL fragment so the demo works in a fresh browser without sending the snapshot to a server
- No build step, runtime dependency, database, API key, analytics, or tracker

It is **not** a production video-processing service. It does not claim legal, privacy-law, athletics-association, or governing-body compliance.

## Privacy and consent model

The prototype treats youth-athlete publishing as a core product boundary:

- Club users release a game and maintain a per-athlete media-release flag.
- Family users must attest to guardian permission before publishing.
- Public profiles use opaque tokens and expose the fictional club coach's contact only.
- Public profile data excludes athlete/guardian email, phone, address, and date of birth.
- Public free text rejects emails, phone patterns, handles, and URLs.
- Revoked and unknown links share the same neutral unavailable state.
- Recruiting pages are marked `noindex` at runtime.
- Upload controls validate metadata, but selected video bytes never leave the browser or enter browser storage.

Every screen carries a “Demo — simulated processing, fictional athletes” notice.

## Routes

Vercel rewrites clean routes to the SPA entry point.

| Route | Purpose |
| --- | --- |
| `/` | Product landing page and demo entry |
| `/club` | Club director overview |
| `/club/roster` | Roster, releases, and reel readiness |
| `/club/games/new` | Local-only match upload simulation |
| `/club/games/:id` | Processing, review, assignment, and failure states |
| `/family/:athleteId` | Family reel curation and publishing |
| `/family/:athleteId/profile` | Privacy-safe recruiting profile editor |
| `/p/:token` | Public, noindex recruiting page |
| any unmatched path | Product-styled not-found page |

## Architecture

- `index.html` — semantic app mount, metadata, and accessible boot state
- `styles.css` — responsive visual system and reduced-motion support
- `app.js` — router, seed model, local repository, deterministic processing, validation, sharing, and rendering
- `tests/` — dependency-free Node tests for source invariants, seed validity, privacy tripwires, and route contracts
- `vercel.json` — clean-route rewrites, no-store HTML behavior, and security headers
- `.github/workflows/validate.yml` — syntax, tests, secret scanning, and banned-claim checks

Browser persistence uses a versioned key. Invalid or outdated state resets to the fictional seed with an in-product notice. Repository methods are asynchronous so durable storage can later replace browser storage without changing screen contracts.

## Run and test

No install or build is required.

```bash
npm test
```

To preview with clean routes, serve the repository root using a static server with history fallback. Vercel supplies that fallback in production. GitHub Actions validates every push and pull request; it must be green before deployment.

## Deployment

The private repository is connected to Vercel Git integration and needs no environment variables.

Before handoff, verify the deployed Git SHA, green validation, unprotected production URL, fresh-browser seeded and edited share links, and private-contact tripwires.

## Production follow-on

A real service would add authenticated club-scoped roles, signed object-storage uploads, durable relational data, a queue for transcoding and detection, HLS delivery, audit records, revocable server-side share tokens, guardian/club consent records, and a formal security/privacy review.
