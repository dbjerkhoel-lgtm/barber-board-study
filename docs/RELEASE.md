# Release reference

- Live URL: https://barberboard.handsinthesmoke.com/
- Cloudflare Pages project: `barber-board-study`
- Last deployment verified in this chat: `51e69e81-de4e-48b6-8762-7132625c71b1`, the study-topic copy corrections, released December 14, 2026.
- Release source commit: `47ddf97cacbdbce3f16472b012960d7a05be61a2` (approved PR #2 merge).
- That release's rollback: `56a4abf0-9107-4880-ac55-bb5c7366c4b3`.
- Public analytics: `G-NL9GYFWKLF`, direct `gtag.js`; no GTM.

These are recorded references, not a claim that production has not changed since verification. Read the current deployment list before a production operation.

The copy release changed five public files: `index.html`, the three landing HTML pages, and `manifest.webmanifest`. It distinguishes the app's study topics from the official exam sections, displays the 13-question business bucket as Shop Habits, and explains that the mock does not follow official topic weights. The existing internal topic key remains compatible with saved progress and deep links. All other footer/disclaimer wording, question data, design assets, analytics, sitemap, grading, timing, and storage code were preserved.

All 31 public production files matched the approved candidate. All nine study regression groups passed against fresh live downloads, including all 50 approved display projections, 506 questions, 40 protected originals, and ten ungraded items. The original preservation file remains 186,947 bytes with SHA-256 `3c7bea3e1af101db3b0c05daa09dae5cd47fc36fa2b6b62b4485fa750d4ab95e`. Native Edge verified the live Shop Habits card opening its matching Practice setup on desktop and the exam disclosure at 390px. Preview copy/layout checks also covered 320, 360, 390, 430, and desktop 1280px. Independent owner phone acceptance remains separate from emulated browser verification.

The private worker was carried forward byte for byte; Access, D1, and invitations were unchanged. Signed-out `/vault` and `/vault/access` still returned the Access login wall. A verified 34-file backup and the preceding production deployment remain available for rollback.

The preceding topic-card release was `56a4abf0-9107-4880-ac55-bb5c7366c4b3`, built from `b217df3998916edd20e23f1359119d0d6ed546e9`, with its own rollback at `ecbdfef4-a652-475f-86cc-e33cded06a2b`.

Pushing this repository does not deploy production. Do not add automatic Cloudflare builds or deployment workflows during repository setup.

For an approved release, record the current rollback deployment, preserve private inputs, build a complete artifact including the security worker, and run preservation, public, private-access, browser, and live checks. Use the existing project and bindings. Do not change unrelated websites, routes, DNS, Access, or D1.

The sitemap has four public canonical URLs:

- https://barberboard.handsinthesmoke.com/
- https://barberboard.handsinthesmoke.com/california-barber-exam-practice-test
- https://barberboard.handsinthesmoke.com/barber-exam-study-guide
- https://barberboard.handsinthesmoke.com/barber-exam-flashcards

Private paths stay unlinked, excluded from the sitemap, disallowed in `robots.txt`, untagged, and protected by Access. Study progress remains local to the visitor's browser.
