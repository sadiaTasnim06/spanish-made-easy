# Spanish Made Easy

A web app for learning everyday Spanish.

## How to run

Use Node.js 22. The version is pinned in `.nvmrc`.

From `spanish-made-easy/`:

```bash
npm install
npm run dev
```

Open the URL Vite prints, usually http://127.0.0.1:5173/.

Without a Supabase project, Sign in explains that the URL and key are missing. Follow [Create the Supabase project](#create-the-supabase-project) and [Create the Cloudflare Turnstile widget](#create-the-cloudflare-turnstile-widget), then restart the dev server. The study sections stay behind sign-in.

```bash
npm test
npm run build
```

`npm test` checks username rules, the sign-in gate, and the six sections for a signed-in learner. `npm run build` typechecks and writes the static site to `dist/`.

## Create the Supabase project

The app needs one free Supabase project.

1. Open [https://supabase.com/dashboard](https://supabase.com/dashboard) and create an account. GitHub or email is enough.
2. Create an organization and choose the **Free** plan.
3. Choose **New project**.
   - Name it `spanish-made-easy`, or any name you will recognize.
   - Set a database password and store it somewhere private, outside this repository. That password is for the Postgres database.
   - Pick a region near you.
   - Leave the instance size on the smallest free option.
4. Wait until the project is active. The first start can take a few minutes.
5. Open the project’s **Connect** dialog. It shows the project URL and the publishable key.
   - If Connect is not on the page, open **Project Settings → API Keys**. There is no separate Settings → API page on current projects.
   - Copy the project URL, shaped like `https://xxxxxxxx.supabase.co`, into `VITE_SUPABASE_URL`.
   - Copy the **publishable** key, which starts with `sb_publishable_`, into `VITE_SUPABASE_ANON_KEY`.
   - Older projects may only show a legacy **anon** key, a long value starting with `eyJ`. That legacy key also belongs in `VITE_SUPABASE_ANON_KEY`.
6. Open **Authentication**, then the **Email** provider. The label may be Providers, or Sign In / Up.
   - Turn **Confirm email** off. The app signs people up with a hidden address that cannot receive mail. If confirmation stays on, the account is created and then stuck.
   - Leave **Allow new users to sign up** on.
7. Open the **SQL Editor**, create a new query, paste the whole file [supabase/migrations/0001_profiles.sql](supabase/migrations/0001_profiles.sql), and run it. You should see a success result. The script also copies usernames created before the table existed. Running it twice will fail on “already exists”; that means the first run worked. If you already ran an older copy of this file, paste and run only the final `insert into public.profiles` statement.

## Create the Cloudflare Turnstile widget

Turnstile is Cloudflare’s free bot check.

1. Open [https://dash.cloudflare.com/sign-up](https://dash.cloudflare.com/sign-up) and create a free account. 
2. In the dashboard sidebar, open **Turnstile**. The direct path looks like `https://dash.cloudflare.com/?to=/:account/turnstile`.
3. Select **Add widget**.
   - Widget name: `Spanish Made Easy`.
   - Hostnames: add `localhost` and `127.0.0.1`. The dev server in this README uses `127.0.0.1`, and the hostname does not include the port.
   - Widget mode: **Managed**.
4. Select **Create**. Cloudflare shows two values on that screen. Copy both before you leave it. The site key stays visible in the widget settings afterwards. The secret is not shown again; if you lose it, rotate the secret from the same widget page.
   - **Site key** goes in `.env` as `VITE_TURNSTILE_SITE_KEY`. This value is public and is safe in the browser.
   - **Secret key** goes in Supabase, not in `.env`. In the Supabase project open **Authentication → Bot and Abuse Protection**, turn on **Enable CAPTCHA protection**, choose **Cloudflare Turnstile**, paste the secret, and save.

## Connect the keys

From `spanish-made-easy/`, copy the example file and fill the three values:

```bash
cp .env.example .env
```

```text
VITE_SUPABASE_URL=https://xxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_...
VITE_TURNSTILE_SITE_KEY=0x...
```

`.env` is gitignored. Restart `npm run dev` after saving it. Vite reads these values only at startup.

## Load the content of the site

1. In the Supabase SQL editor, run [all the migration scripts](supabase/migrations/)
2. In `.env`, set `SUPABASE_SERVICE_ROLE_KEY` to the secret key from Project Settings → API Keys. Do not prefix it with `VITE_`. That key bypasses Row Level Security and is only for the seed command.
3. From `spanish-made-easy/`, run `npm run seed`.

## Hosting

The site is a static Vite app for Cloudflare Pages. There is no install prompt and no offline cache. `public/_redirects` sends unknown paths to `index.html`.

1. In the Cloudflare dashboard, create a Pages project from this repository. Set the root directory to `spanish-made-easy`.
2. Build command: `npm run build`. Output directory: `dist`.
3. Add `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and `VITE_TURNSTILE_SITE_KEY` as build variables. Do not add `SUPABASE_SERVICE_ROLE_KEY`. That key stays in your local `.env` for `npm run seed`.
4. In the Turnstile widget, add the `pages.dev` hostname next to `localhost` and `127.0.0.1`.
5. In Supabase Authentication → URL configuration, add the Pages address.

A second account cannot read the first account's progress. The situation policies allow every signed-in learner to read the dialogues, and allow each learner to read and write only their own score. To check it, finish one situation on one account and open Progress on the other. The second account still shows that situation as not started.

`npm run build` writes `dist/`. The service-role key must not appear in those files. Search the build for `sb_secret_` and `service_role` before you publish.