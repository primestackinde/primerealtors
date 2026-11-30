# Instagram feed setup — beginner's guide

The Our Presence page shows your latest Instagram posts automatically. The code
is already in place; you only need two values from Meta (Facebook/Instagram's
developer platform).

**You never give out your Instagram password.** Meta issues a separate
"access token" — a long random string that only reads your posts. It is stored
server-side (`.env.local` locally, Netlify environment variables in
production) and never reaches the browser.

> Time needed: about 15 minutes. Cost: free. **No App Review and no Facebook
> Page are required** for an account you own (Meta calls this *Standard
> Access*).

---

## Step 0 — One-time: make the account professional

`@primerealtorsjanaharsha` must be a **Business or Creator** account (the API
cannot read personal accounts).

1. Open the Instagram app → **Profile** → **☰ menu** → **Settings and privacy**.
2. **Account type and tools** → **Switch to professional account** → choose
   **Business** (or Creator) → follow the prompts.
3. If it is already professional, skip this step.

## Step 1 — Create the Meta app

1. Go to <https://developers.facebook.com/apps> and log in with any Facebook
   account (your own is fine).
2. If prompted, register as a Meta developer (tick the developer agreement).
3. Click **Create App**.
4. Use case: choose **Other**, then **Business** as the app type → **Next**.
5. Fill in:
   - **App name**: `Prime Realtors website` (anything recognisable)
   - **Contact email**: your email
6. Click **Create app** and complete any security check.

## Step 2 — Add the Instagram product

1. In the left sidebar of the app dashboard, scroll to **Products** (or click
   **Add products**).
2. Find **Instagram** → click **Set up**.
3. Open **Instagram → API setup with Instagram business login** in the left
   menu (wording may vary slightly).

## Step 3 — Generate the token

On the **API setup with Instagram business login** page:

1. Under **Add Instagram account**, add `@primerealtorsjanaharsha` and log in
   with its Instagram credentials when prompted.
2. Next to the account, click **Generate token**.
3. Log in to Instagram again if asked, then confirm.
4. **Copy the token immediately** — it is valid for **60 days**.

> These dashboard tokens are *long-lived* (60 days) and work with
> `graph.instagram.com`, which is what this project defaults to.

## Step 4 — Get the numeric account ID

On the same page, Meta shows the account's **Instagram User ID** — a long
number such as `17841405822304914`. Copy it too.

(If you ever need to look it up again, call
`https://graph.instagram.com/v27.0/me?fields=user_id,username&access_token=YOUR_TOKEN`
— but the ID is normally displayed right in the dashboard.)

## Step 5 — Put the values in `.env.local`

Open `.env.local` in the project root (it is git-ignored, so it never gets
committed) and fill in exactly two lines:

```
INSTAGRAM_ACCOUNT_ID=17841405822304914
INSTAGRAM_ACCESS_TOKEN=EAACEdEose4...your copied token...
INSTAGRAM_API_HOST=graph.instagram.com
```

Leave `META_GRAPH_API_VERSION` empty — the default is fine.

Then restart the dev server (`npm run dev`). Open
<http://localhost:5174/our-presence> — the Instagram section now shows your
real posts, Reels and carousels.

## Step 6 — Production (Netlify)

1. Netlify dashboard → your site → **Site configuration → Environment
   variables**.
2. Add the **same two/three variables** as above.
3. Redeploy the site. New posts appear within ~5 minutes (edge cache) without
   any redeploy.

---

## Troubleshooting

| Symptom on the page | Meaning / fix |
| --- | --- |
| "isn't connected yet" | `.env.local` values are empty, or the dev server was not restarted. |
| "Instagram is temporarily unavailable … (190)" | Token expired or revoked → regenerate in the dashboard (Step 3) and update the variable. |
| "… (permission)" or "(10)" | Wrong account type — redo Step 0 (must be Business/Creator). |
| Grid loads but a Reel shows a play icon with no image | Normal: Instagram withholds the video URL for licensed audio; we fall back to its thumbnail. |
| Posts appear locally but not on the live site | The Netlify environment variables (Step 6) are missing or the site was not redeployed. |

## Renewing the token

The token expires **60 days** after issue. Before it expires, repeat Step 3 and
update the variable in `.env.local` **and** Netlify. (Meta also offers a refresh
endpoint for tokens older than 24 hours, but re-generating from the dashboard
is the simplest habit.)

## Security notes

- The token is only ever read by the server (`netlify/edge-functions` and the
  dev middleware). The browser calls our own `/api/instagram` endpoint only.
- Never put the token in a `VITE_` variable — Vite would compile it into the
  public JavaScript bundle.
- Never paste the token into chat, git, screenshots or client-side code.
- If a token leaks, revoke it in the Meta dashboard and generate a new one.
