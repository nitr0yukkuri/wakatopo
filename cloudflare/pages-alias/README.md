# Cloudflare Pages aliases

This Pages project keeps the full portfolio on the existing Cloudflare Worker and proxies requests to it. That preserves Next.js server rendering, language headers, and the client-side 3D experience without converting the application to a static export.

## Cloudflare Pages settings

- Intended project name: `wakato-lp` (confirm availability when creating the project).
- Deploy type: Direct Upload
- Upload the contents of this directory, keeping `_worker.js` and `index.html` at the archive root.
- Expected Pages hostname: `wakato-lp.pages.dev` if the project name is available. `wakato.pages.dev` is already serving an unrelated attendance-management service, so do not point portfolio DNS at that hostname.

The `_worker.js` file proxies every request to the current Cloudflare Worker and keeps the `pages.dev` hostname in the browser. `index.html` is a readable fallback if the upstream Worker cannot be reached.

Cloudflare supports `_worker.js` in both Wrangler and dashboard drag-and-drop deployments. The ZIP in this directory is for the dashboard drag-and-drop flow.

Direct Upload projects are updated by uploading a new deployment; Cloudflare does not allow switching such a project to Git integration later.

## Automated production deployment

GitHub Actions is the single deployment owner for the existing Worker and Pages Direct Upload project:

1. Pull requests to `main` run lint, TypeScript, localized-copy and workflow checks, Playwright end-to-end tests, and the OpenNext Cloudflare build.
2. A successful push to `main` builds once, uploads this proxy to the existing `wakato-lp` Pages project, then deploys that exact OpenNext artifact to the existing `living-planet` Worker. This keeps the Pages URL on its current Worker while the new version is published.
3. The deployment records the Git commit SHA in the Worker deployment message and Pages deployment metadata. A smoke test requests Japanese and English About pages from both public hostnames.
4. Production deploy jobs are serialized and refuse to deploy if their commit is no longer the latest `main`. A failed deployment opens or updates one GitHub issue.

Cloudflare Workers Builds and Pages Git integration must remain disconnected so they cannot deploy a second, competing build. The Pages project is Direct Upload and remains on that mode.

### Required GitHub environment secret

Add `CLOUDFLARE_API_TOKEN` to the repository's `production` environment. Create a scoped Cloudflare token limited to the existing account with only Workers Scripts edit and Cloudflare Pages edit permissions. The account ID is public and is configured in the workflow; never commit the token or expose it in logs.

### Manual rollback

- Worker: in Cloudflare Workers & Pages, open `living-planet` → Deployments, select the last known-good version, and roll back to it.
- Pages alias: open `wakato-lp` → Deployments, select the last known-good deployment, and roll back.
- After rollback, request `/about?lang=ja` and `/about?lang=en` on both public hostnames and verify the content. Fix the cause on a new commit to `main`; do not redeploy an old commit through the workflow because the stale-SHA guard intentionally blocks it.

## is-a.dev

After the `wakato.is-a.dev` registration is approved by is-a.dev, add it as a custom domain to this Pages project and point it to `wakato-lp.pages.dev`. is-a.dev requests must be prepared and submitted by the account owner, following that service's rules; the registry explicitly prohibits AI-generated registration requests.

