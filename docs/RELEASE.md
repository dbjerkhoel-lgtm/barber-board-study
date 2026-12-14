# Release reference

- Live URL: https://barberboard.handsinthesmoke.com/
- Cloudflare Pages project: `barber-board-study`
- Last deployment verified in this chat: `56a4abf0-9107-4880-ac55-bb5c7366c4b3`, the Home topic-card navigation fix, released December 13, 2026.
- Release source commit: `b217df3998916edd20e23f1359119d0d6ed546e9`.
- That release's rollback: `ecbdfef4-a652-475f-86cc-e33cded06a2b`.
- Public analytics: `G-NL9GYFWKLF`, direct `gtag.js`; no GTM.

These are recorded references, not a claim that production has not changed since verification. Read the current deployment list before a production operation.

The topic-card release changed only `index.html` and `showpiece.css`. All 31 public production files matched the approved candidate, all nine study regression groups passed against fresh live downloads, and all six cards opened their matching Practice setup in a 390px Edge browser check. The 506-question bank and ten ungraded items were preserved. The private worker was carried forward byte for byte; Access, D1, and invitations were unchanged. Independent owner phone acceptance remains separate from emulated browser verification.

Pushing this repository does not deploy production. Do not add automatic Cloudflare builds or deployment workflows during repository setup.

For an approved release, record the current rollback deployment, preserve private inputs, build a complete artifact including the security worker, and run preservation, public, private-access, browser, and live checks. Use the existing project and bindings. Do not change unrelated websites, routes, DNS, Access, or D1.

The sitemap has four public canonical URLs:

- https://barberboard.handsinthesmoke.com/
- https://barberboard.handsinthesmoke.com/california-barber-exam-practice-test
- https://barberboard.handsinthesmoke.com/barber-exam-study-guide
- https://barberboard.handsinthesmoke.com/barber-exam-flashcards

Private paths stay unlinked, excluded from the sitemap, disallowed in `robots.txt`, untagged, and protected by Access. Study progress remains local to the visitor's browser.
