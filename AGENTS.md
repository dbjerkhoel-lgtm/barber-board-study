# Barber Board project rules

Barber Board is a Hands in the Smoke project hosted on the existing Cloudflare Pages project `barber-board-study`.

- Finish each authorized piece of work by committing and pushing safe project changes to `https://github.com/dbjerkhoel-lgtm/barber-board-study`. Do not leave completed work only on this machine. Report any push blocker honestly.
- Never commit credentials, signing keys, private vault contents, private access configuration, invite lists, client data, browser sessions, raw reports, backups, or generated vault workers. Review staged files and run a secret scan before pushing.
- Public source is `site/`. Private server implementation is in `src/vault/`; deployment inputs live outside Git in ignored `private_config/` and other local directories.
- Preserve question wording, answer keys, counts, and app behavior unless the owner explicitly authorizes a change.
- Run `npm run check`, `npm test`, and the applicable build after changes. Substantive app changes also need the established full private-fixture study regression suite and browser verification.
- An owner-directed work item authorizes implementation, commit/push, and production deployment within its stated scope; do not hold it for separate deployment approval. Honor any explicit preview/approval gate or later revocation. A GitHub push alone does not authorize unrelated changes. Cloudflare Access, D1, invites, DNS, routes, and unrelated services may change only when specifically included in the owner's direction.
- Do not use PowerShell.
- Keep approved branding and the independence disclaimer. Do not add personal names or material-provider credits to public copy or metadata.
- Preserve original file bytes and line endings; `.gitattributes` disables automatic line-ending conversion.
