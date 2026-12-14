# Barber Board — The Study Studio

A free California barber exam study app built by **Hands in the Smoke**. Students can practice on their phones without registering, paying, or installing an app.

**Live site:** [barberboard.handsinthesmoke.com](https://barberboard.handsinthesmoke.com/)

## What it does

- 506 practice questions in six study topics, with 496 practice answers and 10 ungraded review-only items.
- Randomized 10-, 20-, 40-, and 95-question practice sessions, plus the full-bank challenge.
- A 95-question, 120-minute timed mock exam with 85 scored and 10 unscored questions; answers stay hidden until submission.
- Flashcards, searchable question browsing, bookmarks, and missed-question practice.
- Progress saved in the visitor's browser, with backup export and restoration.
- Mobile navigation, Home Screen installation, and service-worker support for offline studying.
- Three public landing pages for practice tests, the study guide, and flashcards.

| Topic | Questions |
| --- | ---: |
| Sanitation and Safety | 130 |
| Barbering Theory | 105 |
| Haircutting and Styling | 83 |
| Shaving and Facial Services | 92 |
| Chemical Services | 83 |
| Shop Habits | 13 |

These are the app’s study topics, not the official written exam sections. The Shop Habits display label retains its existing internal topic key so saved progress and topic links remain compatible.

The separate Private Vault is protected by Cloudflare Access. Its server implementation is included here, but its contents, admin identities, signing keys, invite records, and account configuration are intentionally excluded.

## Technology

The public app uses plain HTML, CSS, and JavaScript, with no frontend framework. It uses localStorage for study progress, a web app manifest and service worker for installation/offline support, and direct gtag.js analytics on approved public routes only. Public traffic reports into the Hands in the Smoke GA4 property; private and token-bearing URLs are excluded. Google Tag Manager is not used.

Hosting is Cloudflare Pages. The private server uses a Pages advanced-mode Worker, Cloudflare Access, D1, and JOSE for JWT verification. Node.js powers local tooling and tests; esbuild bundles the private worker when the required private inputs are available.

## Work locally

Use Node.js 22 or newer and npm:

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:8850/. This serves only the public app; private routes are blocked locally. Analytics remains disabled on this local origin. For phone testing on a trusted local network, use `npm run dev -- --host=0.0.0.0` and the computer's LAN address.

```sh
npm run check
npm test
npm run build
```

The public build is written to `build/barber-board/`. It is a local public preview, **not a complete production deployment**: the production vault worker must be included separately. See [development notes](docs/DEVELOPMENT.md) and [release instructions](docs/RELEASE.md).

## Repository layout

| Path | Purpose |
| --- | --- |
| `site/` | Public app, landing pages, artwork, fonts, metadata, sitemap, and hosting files |
| `src/vault/` | Private server and view implementation, without private contents or credentials |
| `tools/` | Local server, syntax checks, and build tooling |
| `tests/` | Analytics privacy, study-entry, and Home topic-card navigation regression tests |
| `private_config/` | Ignored local deployment inputs; never pushed |
| `build/` | Ignored generated output; never pushed |

The first GitHub snapshot preserves the 33 non-secret public and hosting files from the verified HITS analytics release byte for byte. Historical local archives and audit files stay outside the repository. No deployment is triggered by pushing this repository.

## Publishing and maintenance

Use only the existing isolated Cloudflare Pages project, `barber-board-study`. Production changes require explicit owner approval and verification. Do not alter other Hands in the Smoke projects or sites. Release notes identify the known deployment and rollback references.

Completed project work must be committed and pushed to this private repository after checks pass. Private data, credentials, generated vault bundles, and local backups must remain excluded even though the repository is private.

## Independent study resource

Barber Board is an independent educational resource. It is not affiliated with, approved by, or endorsed by the California Board of Barbering and Cosmetology or PSI. These are practice questions, not actual PSI examination questions. Practice scores do not predict official results.

Built by [Hands in the Smoke](https://handsinthesmoke.com/).
