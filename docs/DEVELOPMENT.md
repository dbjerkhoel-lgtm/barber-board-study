# Development

`site/` is the maintained public source. The question library and study logic remain inline in `site/index.html`. Landing pages, styles, artwork, fonts, PWA files, and analytics/entry scripts are alongside it. GitHub setup copied these files without changing their bytes.

Use `npm ci`, `npm run check`, `npm test`, and `npm run build`. Checks cover JavaScript syntax, public metadata, the four-entry sitemap, PWA assets, the nine analytics/privacy and app-entry test groups, and Home topic-card navigation. The card tests cover all six topics, topic/count agreement, ready-to-start setup, and protection for active quizzes and timed exams. These are Node tests, not browser, mobile, installation, native-dialog, or complete study-mode checks. Substantive app changes also need the established full study-app regression suite and browser verification.

`npm run dev` serves public files on loopback port 8850 and refuses private routes. It does not start a Cloudflare session or change production.

## Private server source

`src/vault/` preserves the invitation worker, external Access evaluator, access-management UI, polished study view, and database schema. Repository preparation changed only JOSE import paths and moved the admin array into an ignored configuration module. Production artifacts and settings are untouched.

An authorized operator must restore these ignored inputs through an approved secure channel before assembling the private worker:

- `private_config/vault-admins.mjs`, exporting the existing frozen `ADMINS` array.
- `private_config/vault-build.json`, with file paths named `bankFile`, `accessFile`, and `evaluationFile`, relative to `private_config/`.
- The unchanged private preservation bank, Access configuration (`teamDomain`, `audience`), and evaluation signing configuration at those paths.

Never put actual identities, private bank contents, JWKs, tokens, or invite records into a template, commit, issue, or README. Database schema is code; database contents are not.

`npm run build:vault` creates the complete private bundle in ignored `build/barber-board/`. The bank is checked against SHA-256 `3c7bea3e1af101db3b0c05daa09dae5cd47fc36fa2b6b62b4485fa750d4ab95e`, 466 records, and 186,947 bytes before bundling. Generated `_worker.js` contains sensitive data and must never enter Git.

The private artifact needs the existing Access protection and `VAULT_ACCESS_DB` binding. Do not deploy a public-only build over production or recreate security settings.

## Git workflow

Commit and push completed, verified work. Review `git diff --cached` and staged filenames; run a secret scanner before pushing. `.gitignore` has a root allowlist and recursive credential/data exclusions. A private repository still must not contain private datasets or credentials. Do not use `git add -f` or push retained pre-GitHub history or backup bundles.

Historical releases, test evidence, and private inputs remain in ignored local directories. Edit `site/` for public changes; do not run obsolete generators for new releases.
