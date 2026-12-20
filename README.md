# Shining Vacation Homes

Next.js App Router and React website for Dubai accommodation and property-management enquiries. The team follows up with actual available options; the website has no live inventory, checkout or instant reservations.

## Local setup

Requires Node.js 20.9+ (Cloudflare builds use Node 24). Copy `.env.example` to `.env.local`, then configure the private email settings.

```sh
npm ci
npm run build:next
npm run preview
```

Preview: http://127.0.0.1:4173/. Use `npm run dev` for hot reload. Run only one server on that port. For a Cloudflare worker preview, use `npm run cf:preview`.

## Cloudflare Workers settings

Connect the GitHub repo in Cloudflare Workers/Pages and set:

| Setting | Value |
|---|---|
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |
| Root directory | `/` (repo root) |

`npm run build` runs the OpenNext Cloudflare worker bundle (Next build lives in `npm run build:next`). Use the same production environment variables as Vercel below. Enquiries are emailed directly and are not stored on the website.

`NEXT_PUBLIC_TURNSTILE_SITE_KEY` must be available during the Cloudflare **build**, not only at runtime. Runtime-only values will not show the captcha widget. Keep `BREVO_API_KEY` and `TURNSTILE_SECRET_KEY` as Secrets. Optional local check: `npm run cf:preview`.

## Vercel production settings

Set these values directly in the project's Production environment settings:

| Variable | Value |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Approved public HTTPS origin |
| `ENQUIRY_ORIGIN` | The same origin, without a trailing slash |
| `ENQUIRY_PROVIDER` | `brevo` (HTTP API; works on Cloudflare Workers). Also `gmail` / `resend` |
| `BREVO_API_KEY` | Brevo API key (`xkeysib-…`). SMTP keys (`xsmtpsib-…`) will not work |
| `ENQUIRY_FROM` | Verified Brevo sender (e.g. `info@shiningvacationhomes.com`) |
| `ENQUIRY_TO` | Primary inbox for enquiries |
| `ENQUIRY_BCC` | Optional BCC recipients |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Cloudflare Turnstile site key (public; set at build and runtime) |
| `TURNSTILE_SECRET_KEY` | Cloudflare Turnstile secret key (server-only) |

Vercel uses `npm run check:release && npm run build:next`. Keep its output directory at the Next.js default. Missing production settings intentionally block release.

Always use `npm run build:next` for a plain Next.js output: it validates the prerendered files and generates the script-hash security policy. Use `npm run build` when you need the Cloudflare worker bundle. For a conventional Node host, run `npm start` behind HTTPS.

## Operations

- `npm run check:email`: check Brevo authentication without sending a message.
- `npm run check:live -- https://your-domain`: read-only public route, security-header and metadata checks.

Enquiries are emailed directly to the team and are not stored on the website. Confirm a controlled form-to-inbox test before launch.

Keep `.env.local` and credentials out of Git. Full motion remains enabled. Photographs use existing local responsive WebP files; no request-time conversion is needed.

## Media

Collection photographs originate from https://shiningvacationhomes.com/wp-content/uploads/2025/02/ . The original studio, 1BR, 2BR, 3BR, 4BR and villa JPEGs are retained alongside responsive WebP versions. Photographs illustrate accommodation styles and do not establish live availability. The business must confirm media rights and final privacy/booking arrangements. Font licence files remain alongside their assets.
