# www.zvillemortgage.com on Cloudflare

An Astro copy of the Lovable-built Zville Mortgage site (Cornerstone First Mortgage,
Josh Spiegel), served by a Cloudflare Worker with static assets. Pages, wording,
classes, colors, fonts and images are taken from the live Lovable site and render
the same at desktop and phone widths (page heights and text were checked against
the live site for all 10 pages).

## What changed from the Lovable version

| Lovable | Here |
| --- | --- |
| Contact form saved to Lovable Cloud (`contact_requests` table) | `/api/contact` emails each message to jspiegel@cfmtg.com through Resend |
| Google reviews, news, events and partners loaded from the database | Baked into the pages as they were on 2026-12-06 (edit the `.astro` files to change them) |
| Lovable analytics script | Removed |
| Logo, images and share image hosted by Lovable | Served from this site (`public/`) |
| zvillemortgage.com was the main address | `www.zvillemortgage.com` is the main address; the bare domain redirects to it |

## Files

- `src/pages/*.astro`: one file per page, markup carried over from the live site
- `src/components/Header.astro`, `Footer.astro`, `src/layouts/Base.astro`: shared shell
- `src/data/site.ts`: phone, email, NMLS numbers, hours, apply link, menu
- `public/assets/styles.css`: the original compiled stylesheet (Tailwind output)
- `public/scripts/site.js`: phone menu, calculators, contact form
- `worker/index.js`: www redirect and the contact form API; everything else is static
- `wrangler.jsonc`: Worker, assets, rate limit and email settings

## Run locally

```
npm install
npm run preview      # builds, then serves the Worker at http://localhost:8787
```

## Cloudflare (its own account)

This site lives in its **own Cloudflare account**, separate from the account that
hosts the other sites. Wrangler on this PC must be logged in to that account
before deploying.

1. Create the account at https://dash.cloudflare.com/sign-up (Free plan).
2. Log wrangler out of the other account and into this one (in Windows PowerShell
   use `npx.cmd` if `npx` is blocked by the script policy):
   ```
   npx wrangler logout
   npx wrangler login
   npx wrangler whoami      # should show only the new account
   ```
   To deploy one of the other sites later, log out and back in to that account.
3. `npm run deploy`. The site is then live at
   https://zvillemortgage.<subdomain>.workers.dev.

## Email for the contact form (Resend, free tier)

1. Create an account at resend.com, add the domain `zvillemortgage.com`, and add the
   DNS records Resend lists (in Cloudflare DNS once the domain has moved).
2. `npx wrangler secret put RESEND_API_KEY`
3. Messages go to `CONTACT_TO` in `wrangler.jsonc` (jspiegel@cfmtg.com) and are sent
   from `CONTACT_FROM` (hello@zvillemortgage.com). Replying answers the visitor.

## Moving the domain (removes Lovable)

The domain is registered with GoDaddy (nameservers ns11/ns12.domaincontrol.com).
It has no email (MX) records today, so nothing else depends on its DNS.

1. In the new Cloudflare account, **Add a domain** → `zvillemortgage.com` (Free plan).
   Delete the imported `A` records for `zvillemortgage.com` and `www` that point to
   `185.158.133.1` (Lovable).
2. At GoDaddy, change the nameservers to the two Cloudflare gives you. Wait until
   Cloudflare shows the domain as Active.
3. In `wrangler.jsonc`, uncomment `routes` (www.zvillemortgage.com and
   zvillemortgage.com as custom domains) and run `npm run deploy`. The Worker sends
   zvillemortgage.com to https://www.zvillemortgage.com with a 301.
4. Once the site is live on the domain, disconnect the custom domain in Lovable and
   cancel the Lovable plan.

## GitHub

Repo: https://github.com/jspiegel121-dev/zvillemortgage. Every push to `main`
publishes a test copy to https://jspiegel121-dev.github.io/zvillemortgage/ (built
with `noindex` so Google only lists www.zvillemortgage.com). The contact form there
does not work, because GitHub Pages has no Worker. Cloudflare is deployed from this
folder with `npm run deploy`.
