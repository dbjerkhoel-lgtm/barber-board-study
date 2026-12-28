# Release reference

- Live URL: https://barberboard.handsinthesmoke.com/
- Cloudflare Pages project: `barber-board-study`
- Last deployment verified in this chat: `edd0228b-58f4-4396-ac31-5b019133a1e4`, the two-page SEO metadata pass.
- Release source commit: `afac3866ce987fabe8c734dbefd4c61384984b7c` (explicitly approved for deployment).
- That release's rollback: `fb8b0706-fbd0-4cde-8e1a-2b456cac21d1`.
- Public analytics: `G-NL9GYFWKLF`, direct `gtag.js`; no GTM.

These are recorded references, not a claim that production has not changed since verification. Read the current deployment list before a production operation.

The SEO release changed only the title and meta description on `/california-barber-exam-practice-test` and `/barber-exam-flashcards`. Fresh production downloads verified both titles/descriptions and all 32 public files. Reversing those four metadata replacements reproduces the previous live HTML responses byte for byte; every other public response is unchanged, including existing response-only discovery tags. No URL, design, content, question-bank, functional, analytics, hosting or private-service changes shipped. The original bank SHA-256 remains `3c7bea3e1af101db3b0c05daa09dae5cd47fc36fa2b6b62b4485fa750d4ab95e`, and signed-out vault routes still return the Access wall. A verified 35-file previous-release backup is preserved.

The preceding review release was `fb8b0706-fbd0-4cde-8e1a-2b456cac21d1`, from `4d7d71d33685aab788d9f9fe59c352add08e3923`, with rollback `51e69e81-de4e-48b6-8762-7132625c71b1`.

The review release changed two public files: `index.html` and the new, results-scoped `assets/review-request.css`. Completed quizzes and timed exams show the exact owner-approved review copy immediately after the result summary, linking to `https://g.page/r/CVel_8MwAo9JEAE/review`. The existing GA4 gate controls the added `review_click` event with `page_path`; the analytics implementation, tag and settings are unchanged. Event name, payload and disabled/no-analytics behavior pass regression tests. No GA4 administrative or Realtime access was required or used.

All 32 public production files matched the approved candidate. All nine study regression groups passed against fresh live downloads, including all 50 approved display projections, 506 questions, 40 protected originals, and ten ungraded items. The original preservation file remains 186,947 bytes with SHA-256 `3c7bea3e1af101db3b0c05daa09dae5cd47fc36fa2b6b62b4485fa750d4ab95e`. Reversing only the component helper, its two insertion calls and its stylesheet link reproduces the entire preceding `index.html` byte for byte: questions, answers, study/scoring/timing/storage logic, dashboard, topics, future-shop panels and disclaimers are preserved.

The isolated browser completed a 10-question quiz and fully answered 95-question exam on both preview and production. At 390 by 844px, both live review buttons measured 48px tall, the rendered href matched exactly, and the component was visible below the score/summary without footer scrolling. It was absent from Home, active questions/exams and flashcards. The live review link opened the exact destination in a new tab. Preview Cancel preserved the answer, review mark, position and running timer; confirmed submission worked. No browser errors appeared. Owner physical-phone acceptance remains the final gate. Temporary test server and tabs were closed; no scheduled tasks, recurring automations or polling jobs were created.

For the review release, the private worker was carried forward byte for byte; Access, D1, and invitations were unchanged. Signed-out `/vault` and `/vault/access` still returned the Access login wall. Its verified 34-file backup and preceding production deployment remain available for rollback.

The preceding copy release was `51e69e81-de4e-48b6-8762-7132625c71b1`, built from approved PR #2 merge `47ddf97cacbdbce3f16472b012960d7a05be61a2`. It changed `index.html`, the three landing HTML pages and `manifest.webmanifest` to distinguish study topics from official sections, display Shop Habits and disclose that mock questions do not follow official topic weights. Its rollback is `56a4abf0-9107-4880-ac55-bb5c7366c4b3`.

The preceding topic-card release was `56a4abf0-9107-4880-ac55-bb5c7366c4b3`, built from `b217df3998916edd20e23f1359119d0d6ed546e9`, with its own rollback at `ecbdfef4-a652-475f-86cc-e33cded06a2b`.

Pushing this repository does not deploy production. Do not add automatic Cloudflare builds or deployment workflows during repository setup.

For an approved release, record the current rollback deployment, preserve private inputs, build a complete artifact including the security worker, and run preservation, public, private-access, browser, and live checks. Use the existing project and bindings. Do not change unrelated websites, routes, DNS, Access, or D1.

The sitemap has four public canonical URLs:

- https://barberboard.handsinthesmoke.com/
- https://barberboard.handsinthesmoke.com/california-barber-exam-practice-test
- https://barberboard.handsinthesmoke.com/barber-exam-study-guide
- https://barberboard.handsinthesmoke.com/barber-exam-flashcards

Private paths stay unlinked, excluded from the sitemap, disallowed in `robots.txt`, untagged, and protected by Access. Study progress remains local to the visitor's browser.
