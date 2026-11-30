# React + Vite

Prime Realtors website (prime-realtors.in).

- **Article CMS / blog**: see [`docs/BLOG_CMS.md`](docs/BLOG_CMS.md) for the
  content model, the `/admin` editor, SEO behaviour and the one-time Supabase
  setup steps.
- Commands: `npm run dev` (local), `npm run build` (bundle),
  `npm run lint` (oxlint), `npm test` (vitest).

## Text CAPTCHA

The public contact, site-visit, buyer, and seller forms ask users to re-enter a
six-character code shown above each submit button. This lightweight, client-side
challenge does not require provider keys; it is not a substitute for a
server-verified anti-bot service.

## Instagram feed

The Our Presence page loads the latest posts, Reels, and carousel posts from
`@primerealtorsjanaharsha` through the server-side `/api/instagram` Netlify
Edge Function. It fetches 24 items at a time; **Load more** follows Instagram's
pagination. Successful responses are cached at the edge for up to five
minutes, so new uploads appear without a site redeploy.

To enable the feed, the Instagram account must be a professional account linked
to a Facebook Page, and a Meta app must have Instagram Graph API access. Set
these variables in the Netlify site's environment variables:

- `INSTAGRAM_ACCOUNT_ID`: the professional Instagram account's numeric ID.
- `INSTAGRAM_ACCESS_TOKEN`: a valid server-side access token with the required
  Instagram media-read permissions. Never expose it in a `VITE_` variable or
  commit it to the repository.
- `INSTAGRAM_API_HOST`: optional; `graph.instagram.com` (default) for tokens
  created under **API setup with Instagram business login**, or
  `graph.facebook.com` for Facebook Login tokens. Any other value is rejected.
- `META_GRAPH_API_VERSION`: optional; defaults to `v27.0`.

For the Facebook Login flow, the app/token needs `instagram_basic`,
`pages_show_list`, and `pages_read_engagement`. **For a single account you own,
the Instagram Login flow is simpler**: no linked Facebook Page and no App
Review (Standard Access is enough) — see the step-by-step guide in
[`docs/INSTAGRAM_SETUP.md`](docs/INSTAGRAM_SETUP.md).

**Local development**: `npm run dev` mounts the same edge handler at
`/api/instagram` through a Vite middleware, so no `netlify-cli` is required. Put
`INSTAGRAM_ACCOUNT_ID` and `INSTAGRAM_ACCESS_TOKEN` in a git-ignored
`.env.local` at the project root to see live posts locally; without them the
section shows an honest "isn't connected yet" message. No mock or hard-coded
posts are ever served.

The feed endpoint reports configuration or API errors on the page rather than
silently substituting stale posts. Refresh or replace expiring access tokens in
Netlify as required by Meta.

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.
