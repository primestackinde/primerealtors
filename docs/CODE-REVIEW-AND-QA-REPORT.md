# PrimeRealtors — Code Review, Browser & Mobile Compatibility Report

**Repository:** `ChandraMouli103/PrimeRealtors` (branch `main` @ `b1a51fa`, updated 27 Nov 2026)
**Local path:** `D:\PrimeRealtors`
**Stack:** Vite 8 + React 19 SPA · React Router 7 · Supabase (DB + Auth + Storage) · Netlify (static + Edge Functions) · Vitest · oxlint
**Review dates:** 24 Nov 2026 (a428b30) · **27 Nov 2026 update (b1a51fa + 1 local fix)** · **Reviewer:** automated agent (static analysis + live browser testing)

> **Update 27 Nov:** the 5 new upstream commits (`759b3de`..`b1a51fa` — Explore page, Contact rebuild + captcha, Instagram feed, Blog/BlogView split, route-level code splitting) were reviewed; findings in **§6**. One bug found and fixed locally (`sitePages.js` — Explore route SEO, §6.1). The original review of `a428b30` is preserved in §1–§5.

---

## 1. Executive summary

| Area | Verdict |
|---|---|
| Build & tests | ✅ `npm run build` clean · **65/65 tests pass** · lint 0 errors (6 warnings) |
| Desktop rendering | ✅ All 13 routes render, **0 console errors**, per-route SEO titles |
| Mobile rendering (390 px) | ✅ **No horizontal overflow on any route**, all images have `alt`, all controls named |
| Tablet (768 px) | ✅ No overflow on any route |
| Mobile interactions | ✅ Hamburger menu, Buy/Sell tabs, FAQ accordion, hash-scroll all work |
| Accessibility (Lighthouse) | ⚠️ **95** — color contrast (many elements) + 2 label/name mismatches |
| SEO (Lighthouse) | ✅ **100** — but crawlability gap: nav uses buttons, not links (§3.2) |
| Best Practices (Lighthouse) | ✅ **100** |
| Performance | ⚠️ **17 layout PDFs = 73.4 MB** in the build; main JS bundle 502 KB |
| Security | ✅ No secrets; publishable Supabase key + RLS by design; no XSS sink reachable anonymously |

**Bottom line:** the site is functionally solid and genuinely mobile-compatible (no overflow at 390/768/985 px, working touch interactions). The real work items are **color contrast**, **crawlable navigation**, and **page weight** (the 73 MB of layout PDFs).

---

## 2. Method

1. **Static review** — read every source file: routing, data layer, admin/editor, SEO, edge functions, SQL migrations, CSS breakpoints, tests.
2. **Live browser testing** — Vite dev server on `http://localhost:5173`:
   - Desktop pass: every route loaded, console errors captured, DOM measured.
   - Responsive pass: a temporary same-origin harness (`public/qa-responsive.html`, removed after testing) loaded the real site in 390 px and 768 px iframes and measured `scrollWidth` vs viewport, off-screen elements, missing `alt`, unnamed controls, and tap-target sizes on all 13 routes.
   - Interaction pass (390 px): hamburger open/close + nav, Buy/Sell tab switch, FAQ accordion, hash scrolling.
   - Lighthouse (A11y / Best Practices / SEO) + performance trace on the home page.

---

## 3. Findings

### 3.1 Findings table

| # | Severity | Category | Location | Issue | Suggested fix |
|---|---|---|---|---|---|
| 1 | 🟠 Medium | A11y | `src/Components/Home/Home.css` (`.home-eyebrow`, `.hero-lead`, `.possibility-card p`, `.metric-card-tag`, `.filter-list small`, `.locality-card` texts, `.footer-bottom span`, `.home-button-primary`) | **Color contrast failures (Lighthouse, ~50 nodes).** Examples: `#b6d391` on `#75a85d` = **1.69:1** (needs 4.5); `#75a85d` on white = 2.79:1; `#728074` on `#fbfcf7` = 4.02:1; white on `#b6d391` button = 1.65:1 | Darken the light greens/greys (e.g. `#b6d391`→`#4a7c3f` family) or lighten backgrounds; re-run Lighthouse until 0 contrast failures |
| 2 | 🟠 Medium | SEO | `src/Components/Header/Header.jsx:56-61`, `NewsUpdate.jsx:146,208`, `Home.jsx:238`, `buysell.jsx` | **Navigation is `<button onClick={navigate}>`, not `<a href>`** — crawlers see zero internal links; the only real `<a>` tags are WhatsApp/TOC/footer | Use `<Link to>`/`<a href>` for all internal navigation (keep styling); buttons only for true actions |
| 3 | 🟠 Medium | A11y | `Header.jsx:91` (`.call-button` `aria-label="Call Prime Realtors"` vs visible "80736 48872"), `Home.jsx` (`.locality-map-trigger` `aria-label="Open Janaharsha layout map"`) | **Label-content-name mismatch** (Lighthouse ×2): visible text not contained in the accessible name | Make `aria-label` include the visible text, e.g. `aria-label="Call Prime Realtors 80736 48872"`; drop the aria-label where the text already names the control |
| 4 | 🟠 Medium | Performance | `src/assets/Layouts/*.pdf` (17 files) imported in `buysell.jsx:8-24` & `Presence.jsx:4-20` | **73.4 MB of PDFs** (largest 13 MB) shipped as build assets; linked via `target="_blank"` "View layout" | Compress/linearize PDFs (or move to Supabase Storage / `public/layouts/`); consider `preload="none"`-style lazy anchors; target < 2 MB each |
| 5 | 🟡 Low | Perf | `dist/assets/index-*.js` | Main bundle **502 KB** (uncompressed) — all of Supabase + React Router + TipTap in the entry chunk; Vite warns > 500 KB | `manualChunks` split (react, supabase, tiptap); lazy-load `AdminPortal` (already a separate 431 KB chunk — confirm it's `React.lazy`) |
| 6 | 🟡 Low | A11y | all pages (measured) | **Tap targets:** 14–18 controls per page are < 24 px; ~20–37 < 44 px (WCAG 2.5.5 AAA / 2.5.8 AA) — footer links, filter `small` labels, some nav buttons | Raise interactive min-height to ≥ 24 px (AA) and ideally 44 px (AAA) on touch |
| 7 | 🟡 Low | Quality | `Contact.jsx:28` (`activeContact` unused), `buysell.jsx:26` (`phaseLayouts`), `buysell.jsx:73` (`plotNumber`) | 3 unused variables (oxlint warnings) | Remove or prefix `_` |
| 8 | 🟡 Low | Quality | `BlogPost.jsx:30,87`, `ArticleEditor.jsx:58` | `set-state-in-effect` warnings — cascading renders (React 19 lint) | Derive during render / initialize state directly where possible |
| 9 | 🟡 Low | A11y | `Header.jsx:97-98` | Hamburger has **both** `aria-label` and visually-hidden `.sr-only` span with identical text | Keep one (the sr-only span) and drop the redundant `aria-label` |
| 10 | 🟡 Low | SEO | `public/sitemap.xml` | Static sitemap lists **1 article** (`why-investing-in-open-plots-near-hyderabad`); the DB-driven edge sitemap (`netlify/edge-functions/lib/sitemapHandler.js`) supersedes it on Netlify — but any non-Edge host would serve the stale file | Keep the edge function as the only source; regenerate/delete the static file |
| 11 | 🟡 Low | SEO | `index.html:14` | Hard-coded `canonical` = `https://prime-realtors.in/` — the runtime SEO component rewrites it per route, but non-JS crawlers always see the homepage canonical | Have the edge function inject the correct canonical per route (it already injects other tags) |
| 12 | 🟢 Info | Security | `src/config/supabase.js:11-12` | Publishable (anon) Supabase key committed — **by design** (RLS protects data; `0001_blog_cms.sql` enforces published-only reads + editor-only writes) | None — correct pattern; just never add a service-role key |
| 13 | 🟢 Info | Security | `BlogPost.jsx:251` | `dangerouslySetInnerHTML` for article HTML — content is editor-authored (TipTap) and only writable by signed-in editors; no anonymous input path | Optional: sanitize on save (e.g. DOMPurify) as defense-in-depth |
| 14 | 🟢 Info | — | `Contact.jsx:45-58` | Contact form submits via WhatsApp deep link (`wa.me`), not a server — no backend, no spam vector, works offline | None |
| 15 | 🟢 Info | — | `netlify.toml`, `public/_redirects` | SPA fallback + security headers (X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy) present; immutable asset caching | None |

### 3.2 The crawlability gap (detail on #2)

Every internal navigation in the app is a `<button>` + `useNavigate()`:

```jsx
// Header.jsx:61
<button className={...} onClick={() => goTo(item.href)}>{item.label}</button>
// NewsUpdate.jsx:208
<button type="button" onClick={() => navigate(`/news-update/${article.slug}`)}>…</button>
```

Googlebot renders JS, so indexing mostly works — but link equity, `href` discovery, and non-rendering crawlers (social, LLM, some SEO tools) see **no internal links**. Converting these to `<Link>` is a one-line-per-site change with real SEO upside.

### 3.3 Security detail

- **No hardcoded secrets.** The only committed key is the Supabase *publishable* key, which is designed to be public; `supabase/migrations/0001_blog_cms.sql` turns on RLS: `anon` can only `select` rows with `status='published'`; writes require a signed-in editor (`authenticated` + `auth.uid()` policies via the "Signed-in editors manage articles" policy).
- **Admin** (`/admin`) is a Supabase Auth login form — no client-side "unlock", no password in code. `noindex` is applied by the edge function and the SEO component.
- **XSS:** the only HTML sink is the article body, writable exclusively by authenticated editors; there is no anonymous write path. Residual risk is a malicious/compromised editor account — sanitizing on save would close it.
- **Forms** go to WhatsApp deep links — no server endpoint to abuse.
- **Headers** (Netlify): X-Frame-Options DENY, nosniff, Referrer-Policy, Permissions-Policy. (No CSP — the edge function injects inline JSON-LD, so a CSP would need hashes/nonces; recommended but not critical.)

### 3.4 Mobile / responsive static analysis

- **Viewport meta:** ✅ `width=device-width, initial-scale=1.0` on every page.
- **Breakpoints in use:** 980, 900, 800, 760, 700, 640, 600, 560, 520, 500, 480, 420, 360 px — plus `prefers-reduced-motion` blocks. Every component has at least one mobile breakpoint (Header 800/520, Home 980/900/700/600/560/420, buy 760/480, Gallery 800/480, Presence 800/480, Contact 760/420, News 900/760/500, Blog 900/600, Footer 800/500, FAQs 640, Legal 640, Admin 1024/760, ThankYou 520/360).
- **Overflow risk:** none found at 390/768/985 px. The harness flagged individual *cards inside horizontal scrollers* (metric cards, attraction cards on Home/Presence) extending past the viewport — these sit in `overflow-x: auto` carousels and do **not** cause page-level scroll (verified: `scrollWidth == clientWidth` on all routes).
- **Touch targets:** menu toggle 34 px, nav links 44 px, but footer links / filter chips / small labels are < 24 px tall (finding #6).
- **Mobile nav:** hamburger → full-screen forest-green overlay, closes on navigation, `aria-expanded` toggles correctly (verified live).

### 3.5 Test coverage map (65 tests, all passing)

| File | Covers | Gaps |
|---|---|---|
| `blogRules.test.js` (17) | slugify, validation, status transitions | — |
| `edgeDispatch.test.js` (10) | edge function routing/dispatch | actual Supabase fetch paths |
| `adminSecurity.guard.test.js` (9) | admin route/status guards | — |
| `seoShared.test.js` (9) | shared SEO builders | — |
| `articleMapper.test.js` (7) | DB row → article mapping | — |
| `injectHead.test.js` (7) | edge HTML head injection | — |
| `sitemap.test.js` (6) | sitemap generation | — |
| **—** | **no component/UI tests** (no React Testing Library), no form tests, no `blogService` network tests | add RTL smoke tests for Header/Contact/forms |

### 3.6 Supabase / env dependency

- The site **renders fully without credentials for all static content** (home, presence, buy/sell, gallery, FAQs, contact, legal). Only `/news-update` (article list) and `/news-update/:slug` depend on Supabase; with the committed publishable key they work out of the box (verified live — articles load). Admin needs a Supabase Auth user (created in the dashboard).
- Edge functions read `SUPABASE_URL` / `SUPABASE_PUBLISHABLE_KEY` env vars, falling back to the same committed values.

---

## 4. Browser test results (live)

### 4.1 Desktop (985 px window) — all routes

| Route | Renders | Console errors | H1 | Overflow |
|---|---|---|---|---|
| `/` | ✅ 5,210 chars | 0 | — (hero is `h1`-less; sections use `h2`) | none |
| `/our-presence` | ✅ | 0 | ✅ | none |
| `/buy-sell` | ✅ (tabs work, `?tab=sell` verified) | 0 | ✅ | none |
| `/gallery` | ✅ 13 imgs, all `alt` | 0 | ✅ | none |
| `/news-update` | ✅ articles load from Supabase | 0 | ✅ | none |
| `/faqs` | ✅ native `<details>` accordion | 0 | ✅ | none |
| `/contact` | ✅ form + path cards | 0 | ✅ | none |
| `/privacy-policy`, `/terms-and-conditions` | ✅ | 0 | ✅ | none |
| `/thank-you` | ✅ | 0 | ✅ | none |
| `/admin` | ✅ sign-in screen | 0 | — | none |
| unknown URL | ✅ 404 page | 0 | ✅ | none |

### 4.2 Mobile (390 px iframe, real site)

All 13 routes: **0 px horizontal overflow**, viewport meta correct, **0 images missing `alt`**, **0 unnamed controls**. Hamburger opens (full-screen nav, `aria-expanded=true`), Contact nav navigates and closes the menu, Buy/Sell → Sell tab switches, FAQ items expand.

### 4.3 Lighthouse (home, desktop)

| Category | Score |
|---|---|
| Accessibility | **95** (color-contrast, label-content-name-mismatch) |
| Best Practices | **100** |
| SEO | **100** |

Performance trace: 1 long task (132 ms), no layout thrash; total blocking ~83 ms.

### 4.4 Weight

- Entry JS **502 KB** + Admin chunk 431 KB (lazy) + CSS ~120 KB total.
- **17 PDFs = 73.4 MB** (13 MB largest) — the dominant weight problem, though only fetched when a "View layout" link is clicked (verified: plain `<a target="_blank">`, no preload).

---

## 5. Top 10 recommended fixes (by impact)

1. **Fix color contrast** (finding #1) — biggest a11y win; darken light greens/greys site-wide.
2. **Convert nav/buttons to `<Link>`** (finding #2) — real SEO gain, tiny diff.
3. **Compress the 17 layout PDFs** (finding #4) — 73 MB → target ≤ 10 MB total.
4. **Fix the 2 label/name mismatches** (finding #3) — Lighthouse a11y → 100.
5. **Code-split `manualChunks`** + confirm AdminPortal lazy (finding #5).
6. **Raise tap targets to ≥ 24 px** on footer/filter controls (finding #6).
7. Remove 3 unused vars + address 3 `set-state-in-effect` warnings (findings #7–8).
8. Add a **CSP** via the edge function (hash/nonce for the JSON-LD) — defense-in-depth.
9. Delete/regenerate the static `sitemap.xml` so only the edge sitemap exists (finding #10).
10. Add **React Testing Library** smoke tests for Header/Contact/forms (gap in §3.5).

---

## 6. Update — review of the 5 new commits (27 Nov 2026, `a428b30` → `b1a51fa`)

### 6.1 Bug found & fixed locally

| # | Severity | Category | Location | Issue | Resolution |
|---|---|---|---|---|---|
| N1 | 🔴 High | SEO | `src/config/sitePages.js` (missing entry) | New `/explore-janaharsha` route (in `App.jsx` + Header nav) was **not registered in `SITE_PAGES`** → client SEO showed **"Page Not Found"** title, and the Netlify edge would inject 404 meta + **real 404 status** for the page in production (routeStatusHandler). Sitemap also omitted it. | **Fixed locally (uncommitted):** added the `/explore-janaharsha` entry (title/description/priority). Verified live: correct title, canonical, description; 17 layout cards render; included in `sitemapPages()` automatically. |

### 6.2 New-commit findings table

| # | Severity | Category | Location | Issue | Suggested fix |
|---|---|---|---|---|---|
| N2 | 🟠 Medium | A11y/Security | `src/Components/Recaptcha/CaptchaChallenge.jsx:55` | The 6-char captcha code is exposed via `aria-label="CAPTCHA code: 5PDWD6"` — a screen-reader user can pass it, but so can any bot reading the DOM (it's client-side by design, so this is a soft speed-bump, not real bot protection) | Acceptable for a WhatsApp hand-off form (no server endpoint to abuse); if real protection is ever needed, move to a server-verified captcha (hCaptcha/Turnstile) |
| N3 | 🟡 Low | Perf | `src/Components/Explore/Expolre.jsx:5-21` | Explore page statically imports **all 17 layout PDFs again** (73.4 MB) — now duplicated across 3 route chunks (Explore, Buysell, Presence) | Same fix as #4 in §3.1: compress/host PDFs once centrally; import paths are already shared assets, so the 73 MB is one copy on disk but referenced from 3 chunks |
| N4 | 🟡 Low | Quality | `Expolre.jsx:42-66` | Formatting/indentation is off (stray braces on `function Explore()`, `export default Explore;`), file name typo `Expolre.jsx`, unused `layoutImage` import | Clean up; rename to `Explore.jsx` |
| N5 | 🟡 Low | Quality | `src/Components/Presence/Presence.jsx:9` | New lint warning: unused `locations` variable | Remove |
| N6 | 🟡 Low | SEO | `public/sitemap.xml` vs `SITE_PAGES` | Static sitemap is missing `/blog` and (before my fix) `/explore-janaharsha`; the edge sitemap uses `SITE_PAGES` so production is correct once N1 is committed | Regenerate/delete the static file (same as #10 in §3.1) |
| N7 | 🟢 Info | Security | `netlify/edge-functions/lib/instagramFeedHandler.js` | **Well built:** allow-listed API hosts (typo-proof), token never leaves the server, error messages redact the token, pagination cursor validated (length + control chars), 503 when unconfigured, cached 60s/300s | None |
| N8 | 🟢 Info | Security | `vite.config.js:16-91` | Dev-only middleware mounts the real edge handler for `/api/instagram`; env vars copied to `process.env` server-side only, never exposed to the client bundle; `.env.local` git-ignored | None |
| N9 | 🟢 Info | Quality | `src/Components/Blog/Blog.jsx` | New `/blog` index uses real `<Link>` elements (crawlable — the §3.1 #2 pattern is *not* repeated here) and has loading/error/empty states + retry | Apply the same `<Link>` pattern to Header/NewsUpdate/Home nav (existing finding #2) |
| N10 | 🟢 Info | Perf | `src/App.jsx:10-23` | All routes now `React.lazy` + `Suspense` — route-level code splitting shipped (addresses §3.1 #5); verify `manualChunks` in the build output | Check `dist/assets` chunk sizes after deploy |
| N11 | 🟢 Info | A11y | `Contact.jsx:34-51` | Submit flow: validate captcha → open WhatsApp tab with `opener=null` + `location.replace` (reverse-tabnabbing-safe), pop-up blocker handled with a clear message, form + captcha reset | None — good pattern |
| N12 | 🟢 Info | — | `InstagramFeed.jsx` | Dedupes pages by id, keeps tiles on load-more failure, honest not-connected state (503 → friendly message, no mock data), skeleton loading, `DEV`-only error details | None |

### 6.3 Verification after the new commits (with local fix)

| Check | Result |
|---|---|
| `npm ci` | ✅ 109 packages |
| `npm run lint` | ✅ exit 0 (warnings only: unused `locations`, 3× set-state-in-effect, 2 unused vars) |
| `npm test` | ✅ **89/89** (10 files — +24 new: captcha, Instagram feed/service, edge dispatch) |
| `npm run build` | ✅ clean, 927 ms |
| `/explore-janaharsha` live | ✅ title/canonical/description correct after fix; 17 phase cards; 0 overflow; 0 console errors |
| `/blog` live | ✅ renders, crawlable links, 0 errors |
| `/contact` captcha | ✅ submit disabled until code matches; refresh + error states work |
| Instagram feed | ✅ not-connected state renders honestly without env vars (503 path) |

**Note:** the N1 fix is local-only (uncommitted). The 5 upstream commits are untouched in git history.

---

*Report generated from the live clone at `D:\PrimeRealtors` (`main` @ `b1a51fa` + local `sitePages.js` fix). The temporary test harness was removed.*