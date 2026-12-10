# nafta.al

**Çmimi i naftës dhe benzinës sot, në çdo stacion në Shqipëri.**
Open-source fuel prices for Albania.

nafta.al shows today's diesel, petrol and LPG price at every fuel station in
Albania, cheapest first, by city, by company and on a map. Each price says where
it came from:

1. **Company:** station owners enter prices in the company panel (`/panel`).
2. **Driver:** anyone can report the price they saw at the pump.
3. **Cap:** otherwise we show the official maximum price set by the
   Transparency Board (Bordi i Transparencës).

Reports older than the newest cap, above the cap, or far below it are ignored.

## Stack

- [Next.js 16](https://nextjs.org) (App Router, Cache Components) + Tailwind CSS
- [Supabase](https://supabase.com) (Postgres) for stations, prices, caps and company logins
- [MapLibre](https://maplibre.org) with [OpenFreeMap](https://openfreemap.org) tiles
- Station list from [OpenStreetMap](https://www.openstreetmap.org), imported weekly

Without Supabase the site runs read-only from the JSON files in `data/`, which
is enough for local development.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # unit tests
npm run import:stations   # refresh data/stations.json from OpenStreetMap
```

## Deploy (Vercel + Supabase)

1. Create a Supabase project and run `supabase/migrations/0001_init.sql` in its SQL editor.
2. Import the repo in Vercel and set the environment variables below.
3. In GitHub, add the same Supabase values as repository secrets, then run the
   **Import stations from OpenStreetMap** workflow once to fill the database.
   Run `npx tsx scripts/caps.ts sync` (or the **Add official price cap** workflow) to load the caps.
4. Point `nafta.al` at Vercel from your registrar's DNS settings.

| Variable | Where | What |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Vercel, GitHub secret | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Vercel | Supabase anon key, used only for panel login |
| `SUPABASE_SERVICE_ROLE_KEY` | Vercel, GitHub secret | Server-side key. Never expose it to the browser |
| `SITE_URL` | Vercel, GitHub variable | `https://nafta.al` |
| `REVALIDATE_SECRET` | Vercel, GitHub secret | Any long random string; lets scripts refresh the site |
| `IP_HASH_SALT` | Vercel | Any long random string; salts the IP hashes used for rate limits |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | Vercel | Optional Cloudflare Turnstile spam check on reports |

## When the Board publishes new prices

Open **Actions → Add official price cap → Run workflow**, enter the date, time and
retail caps, and paste the link to the decision. It updates `data/caps.json`,
the database, and refreshes the site.

## Giving a company access to the panel

In Supabase: **Authentication → Users → Invite user** with their email, then run

```sql
insert into company_members (user_id, company_slug)
select id, 'kastrati' from auth.users where email = 'owner@example.com';
```

Company slugs are in `data/companies.json`.

## Open data

- `GET /api/v1/prices` (JSON) and `GET /api/v1/prices.csv`

## License

Code: [GNU AGPL-3.0](LICENSE). If you run a modified version publicly, you must
share its source. Station data: © OpenStreetMap contributors,
[ODbL](https://opendatacommons.org/licenses/odbl/).
