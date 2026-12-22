# Project status: where we continue

_Last updated: 2026-12-22 (security deps #68, free week offer #63 and lead admin #64 merged)._

## In progress

Read this first, from your phone or from the cloud. The lead (`Cloud code`) updates it at the end of every piece of work.

| What | Who | Where | State |
|---|---|---|---|
| UI/UX design audit 2026-12-10 report | `Local UI UX` (archived) | branch `docs/design-audit-2026-12-10` | report not merged into `main`; PR 4 (RU parity) skipped by the owner; PR 6 (new features) not started |
| TypeScript 7 | Dependabot | #44 | red: `typescript-eslint` does not support TS 7 yet; left open |

**Owner decisions:**
1. Buttons stay uppercase (one system, `buttonClass`).
2. Price is published: **3% of each load's rate-con gross**, no minimum or cap, against the usual 6–8%. Starter MC, Owner-Operator and Fleet are all 3%; Web & Brand stays one-time; week to week, one week notice; one invoice per week. Constants in `src/shared/config/pricing.ts`.
3. Sample data is labelled "Example" / «Пример».
4. Draft guides are listed as "Coming soon", without links.
5. Audit PR 4 (RU parity) is skipped.
6. New: a "1 week free" offer (#63) and a lead admin page (#64), both merged 2026-12-22.
7. The free week is for new Trucker HQ clients only, once per MC number (2026-12-13).
8. The claim form has an optional, unchecked marketing SMS checkbox; the consent line covers only the call and text about the request (2026-12-13).

Still open: consent texts (including the marketing SMS checkbox) need a legal review; RU copy of the offer needs a native review; claims to confirm (no setup fee, 2–5 days, we call within 15 minutes).

**Owner, on GitHub:** Dependabot alerts stay off until launch (owner's decision, 2026-12-12); see step 9 in "Blocked on the client". The `dependabot.yml` from #38 only opens update PRs.

**History (2026-12-22):** `main` was rewritten at the owner's request to drop AI co-author trailers and session links from commit messages; files are unchanged. Re-clone, or run `git fetch origin && git reset --hard origin/main` on a clean `main`. Old local branches still carry the old history: start new work from the new `main`.

**Maintenance:** `npm audit` shows 0 vulnerabilities after #68 (2026-12-22). Dependabot opens the weekly PRs; majors of `@types/node` are ignored (raise them by hand with the Node runtime).

**Merged 2026-12-22:**
- #68, `next` 16.5.2 (high advisories: Server Action redirect credential disclosure, image optimizer DoS) and `vite` 8.4.5 (critical: dev server RCE), plus the Dependabot group from #67, closed (`e16a66e`)
- #63, "1 week free" offer: scroll banner, claim form, auto email asking for company details, details form, Telegram + email alerts, tables `free_week_requests` / `free_week_details` (`519d6b7`)
- #64, lead admin at `/admin`: password login, signed session cookie, lead list and detail, REPEAT MC flag; 404 while not configured (`d4e484e`)
- #65, #66: this file (`ef56386`, `f79d327`)

**Merged 2026-12-11, audit work:**
- #48, audit PR 1: mobile and a11y blockers (`90b7e8b`)
- #53, audit PR 2: placeholder phone becomes "Request a call", all call CTAs through `CallLink`, dead ends removed (`95ed044`)
- #54, 3% pricing across the site (`d8bcbeb`)
- #55, carrier lookup: MC numbers searched as MC, FMCSA errors shown instead of samples (`3dfb459`)
- #56, jobs: city cards, one match CTA, sample marking (`e9cd815`)
- #57, profit tool phone bar and verdict, guide layout, Turnstile submit (`e5479f1`)
- #58, draft guides as "Coming soon" (`76859b5`)
- #59, colour tokens, form control states (`72f0367`)
- #60, one uppercase button system (`bf57653`)
- #61, `Eyebrow` component and solid `Badge` (`eef0d94`)
- #62, one type scale (`text-meta`, `text-data`, `text-lead`), tracking set, `rounded-control` (`974cfb1`)

**Merged earlier (2026-12-11, dependencies):**
- #42, minor and patch group: `next` 16.5.1, React 19.3.1, Vitest 5.1, Playwright 1.65 and more (`6ad1122`)
- #39, #40, #41: `actions/checkout`, `upload-artifact`, `setup-node` v7 (`38be712`, `7f58a5c`, `38af03d`)
- #47, Dependabot ignores `@types/node` majors (`71837a6`); #43 (`@types/node` 26) and #49 closed
- #45, `@testing-library/jest-dom` 8 (`8deb609`); #46, `jsdom` 31 (`e17539e`)
- #51, `@types/node` ^24, matching Node 24 on hosting (`1263d51`)
- #50, ESLint 10 (`deaadf1`)
- #36, `cross-spawn` 7.1.2, the only critical in `npm audit` (`0f0296d`)
- #38, Dependabot (npm weekly, minor and patch grouped; Actions monthly) and an `npm audit --audit-level=high` step in CI (`f270963`). A new high or critical advisory now fails CI on every PR until it is fixed.

**Merged earlier (2026-12-09):**
- #31, the visual UI/UX audit (`dd8ec70`)
- #33, session rules (`883b588`)
- #32, hiding placeholder prices, team and quotes, design tokens, labels (`7cc0255`). Prices were deleted, not switched off; when the real prices arrive, restore them from the history of #32.

## Needs local

Steps that need the PC: `.env`, logged-in CLIs, local files, browser checks, deploy. The lead adds them here. The local session does one, marks it done and reports back.

| Step | Session | Inputs | Done when | State |
|---|---|---|---|---|
| Visual check of #32 at 375 px and at desktop width, EN and RU: home pricing, dispatch hero, start wizard aside, guides byline | `Local UI UX` | `main` at `7cc0255` | screenshots look right, or a fix PR is open | done 2026-12-10: all four look right |
| After #63 merges: apply migration `20261211000000_free_week` on Supabase; set `RESEND_API_KEY`, `LEADS_NOTIFY_TO`, optional `TELEGRAM_BOT_TOKEN` + `TELEGRAM_CHAT_ID` on Hostinger | `Local code` | `.env.example`, `supabase/README.md` | a test claim arrives by email (and Telegram) and is saved | ready: #63 merged 2026-12-22 |
| After #64 merges: set `ADMIN_PASSWORD` (12+ chars) and `ADMIN_SESSION_SECRET` (`openssl rand -base64 48`) on Hostinger; log in at `/admin` | `Local code` | `.env.example` | `/admin` shows the test lead; without the vars it is a 404 | ready: #64 merged 2026-12-22 |

## Decisions

- **Domain:** `truckerhq.us` is the primary and canonical domain (apex, no www). `truckerhq.com` is taken (parked at Namecheap).
- **Redirect domain:** `truckerhqusa.com` (or `thetruckerhq.com`) redirects 301 to `.us`.
  - The `.us` registrant must be the client's US company.
- **Audience:** the US only, for dispatch and hire-drivers services, in EN and RU.
- **Future subdomains:** tools may become separate apps on subdomains later.
  - `/dispatch` stays a subfolder, for SEO.
- **Hosting:** Hostinger Business/Cloud "Node.js Web App" (Node 24, built from GitHub `main`) behind Cloudflare (proxied DNS, SSL Full strict).
  - Fully off Vercel.
- **Email:**
  - mailboxes on Hostinger Email (`@truckerhq.us`);
  - transactional mail through Resend (apex verified, bounce records on `send.`).

## Done (merged to `main`)

| PR | What |
|---|---|
| #16 | See the list below. |
| #17 | The default email sender is derived from `SITE_HOST`. |
| #18 | See the list below. |
| #19 | This status file and the README refresh. |
| #20 | Durable SMS throttle (`sms_sends`), startup integration log, `/api/health`, RU dispatch wizard and RU footer. |
| #21 | Field-level form errors, static carrier lookup (+ `/search`), tool guides with FAQPage, CSP report endpoint, language normalization. |
| #22 | Cleanup: dead exports and files, build artifacts, docs refresh. |
| #23 | Real FMCSA census stats on the 50 state pages (now indexable). |
| #24 | Draft bodies for the 10 stub guides behind a review gate. ESLint ignores `.claude/worktrees`. |
| #26 | RU tools hub + 3 RU tools, six `/dispatch/<service>` pages, protest period fix. |
| #27 | `/pricing` (EN + RU) and `/jobs/russian-speaking`. |

PR #16:
- `next` 16.4.3, fixing the critical self-hosting advisories.
- `CF-Connecting-IP`, `CF_ORIGIN_SECRET`, and Origin required on POST.
- Non-US NANP numbers blocked.
- `NEXT_PUBLIC_SITE_URL` / `NEXT_PUBLIC_INDEXABLE`.
- Lead email alerts.
- Sample and thin pages noindexed.
- JSON-LD graph, keyword H1s, `/llms.txt` and AI bots in robots.
- Local hero images and a streamed carrier lookup.
- Accessibility pass.
- Carrier score and profit calculator fixes.
- RU SMS plumbing (gated).

PR #18:
- Turnstile on all 6 forms.
- SMS consent evidence (TCPA). SMS is sent only with consent.
- Supabase secret key.
- RLS migration (`supabase/migrations`), validated on Postgres 17.
- CSP update.
- `docs/launch-runbook.md`.

Audit reports and the original plan are in `docs/audit/2026-10-28/`.

## Deploy order (migrations)

1. Set `SUPABASE_SECRET_KEY` and deploy the current `main`.
2. Apply, in order:
   1. `20261028000000_leads`
   2. `20261028010000_sms_sends`
   3. `20261028020000_normalize_language`

The migrations revoke anon access and add CHECKs that reject values an older build would write. See `supabase/README.md`.

## Blocked on the client (launch blockers)

1. Buy `truckerhq.us` (+ the redirect `.com`) under the US company.
2. Cloudflare account. Hostinger Business/Cloud plan (US datacenter).
3. Real values to replace the placeholders:
   - phone, dispatch fee, hire-drivers prices;
   - USDOT/MC, legal entity, address;
   - founder/team, guide author.
4. Lawyer-reviewed Privacy (cookies, CPRA, SMS no-share), Terms and SMS Terms.
5. Supabase prod project (Pro, us-east) plus access. Then apply the migration. **Order matters:**
   1. Set `SUPABASE_SECRET_KEY` and deploy.
   2. Apply the migration.
6. Turnstile keys (Cloudflare dashboard).
7. Native-speaker review of RU copy:
   - home H1 "Диспетчер для траков…";
   - dispatch H1 "…за фикс в неделю";
   - SMS templates (`RU_SMS_APPROVED=false`);
   - consent text, including the RU cookie banner (`src/components/ConsentBanner.tsx`);
   - RU tools (PR #26): `src/features/profit/data/profit-copy.ts`, `src/features/compliance/data/new-mc-checklist.ts`, `src/features/compliance/data/compliance-alerts-copy.ts`, `src/app/_tools/tools-hub-copy.ts`. Unsure terms: "Ставка безубыточности", "Толлы и весовые", "страховая подача (filing)", "Узнайте раньше брокера".
8. Twilio A2P 10DLC. Happens after launch, because it needs the privacy/terms URLs live.
9. Activează Dependabot alerts + security updates: https://github.com/adry999/truckerhq/settings/security_analysis (proprietarul, din UI; tokenul gh local nu are Administration write, API-ul dă 403).

Go-live steps: follow `docs/launch-runbook.md` top to bottom.

## Remaining code work (not blocked)

### P1: before or at launch

- [x] Visual check of the home hero on mobile (iPhone 13 viewport, no horizontal overflow).
- [x] Durable SMS throttle: Supabase `sms_sends` table (migration `20261028010000`), with an in-memory fallback.
- [x] Startup integration log (`src/instrumentation.ts`) and `GET /api/health`, which returns `{ ok, leads }` so it doesn't reveal which integrations are set.
- [x] RU dispatch wizard at `/ru/dispatch/start` and an RU footer. **The RU strings need native review** (`src/features/dispatch/data/start-wizard-copy.ts`, `src/shared/i18n/footer-copy.ts`).
- [x] HomeDispatch image is local, with honest alt text. It's still a stock placeholder (a gaming desk), so swap it for a real photo of the team. `remotePatterns` stays only as a fallback for the state hero map.
- [x] **Placeholder gate.** `npm run build` runs `check:placeholders` first; an indexable build fails while placeholders remain or `NEXT_PUBLIC_SITE_URL` is unset.
- [x] Fail closed on the live site: without `TURNSTILE_SECRET_KEY` or `CF_ORIGIN_SECRET`, lead forms return 403 when `NEXT_PUBLIC_INDEXABLE=true`.
- [x] A lead whose Supabase insert fails is still emailed to `LEADS_NOTIFY_TO`, labelled "(NOT SAVED)".

### P2: soon after launch

- [ ] Enforce CSP: move from Report-Only to enforcing, after a clean week of reports. Reports are logged by `POST /api/csp-report` as `[csp-report]` lines.
- [x] Carrier lookup landing is static. Searches go to `/tools/carrier-lookup/search` (noindex), and old `?q=` links 307-redirect there.
- [x] Field-level API errors (`{ error, fields }`) shown inline. Wizards jump back to the step that has the error.
- [x] Lead `language` normalized to EN/RU (driver_language EN/RU/ANY), with migration `20261028020000`. **Deploy the app before applying it.**
- [x] The dispatch wizard requires at least one lane.
- [x] Dropped the unused `count` / `jobs` fields from the jobs data.
- [ ] Error monitoring (Sentry): needs a DSN. Uptime monitor: point it at `GET /api/health`.
- [ ] Disconnect the Vercel GitHub integration. Hosting moved to Hostinger, and the Vercel preview check fails with a rate limit on PRs.

### SEO / content (highest growth impact, needs client input)

- [~] 10 guide drafts are written (PR #24) in `src/features/guides/data/bodies/`. **Client review needed:**
  1. Preview each draft on `npm run dev`. Drafts show a banner.
  2. Resolve the `// REVIEW:` comments.
  3. Set `reviewStatus: "approved"` per guide. The guide is then indexed and added to the sitemap automatically.
- [x] Real per-state FMCSA census stats (`src/features/carriers/data/states/census.json`, dataset `az4n-8mr2`). The 50 state pages are indexable and in the sitemap. Refresh with `npm run data:census` (about 1 minute, optional `SOCRATA_APP_TOKEN`), ideally quarterly, and commit the JSON.
- [ ] Real job listings. City pages index automatically once there are enough non-sample jobs.
- [x] Prose, formula, worked example and FAQPage on profit-per-mile and the carrier lookup. The numbers come from the model code.
- [x] Six service pages (PR #26): `/dispatch/{dry-van,reefer,flatbed,step-deck,power-only,new-authority}`, indexable, in the sitemap and llms.txt, linked from `/dispatch`. Content in `src/features/dispatch/data/service-pages.ts`. **Client review:** resolve the 9 `// REVIEW:` comments (equipment experience the team really has, oversize/permit loads out of scope, brokers that accept new MCs, Starter MC pricing after 6 months).
- [x] Protest period fixed to 10 days from FMCSA Register publication (49 CFR 365.203) in the New MC checklist; it said 4 days.
- [x] `/pricing` + `/ru/pricing` and `/jobs/russian-speaking` (PR #27), in the footer, sitemap and llms.txt. No Offer JSON-LD until prices are real. **Client review:** `// REVIEW:` in `src/app/_pricing/pricing-copy.ts` (no setup fee, payment method, Starter MC after 6 months) and `src/features/jobs/data/russian-speaking-copy.ts` (English-proficiency wording, CDL test language).
- [ ] New pages: `/tools/broker-check`. RU versions of the service pages.
- [x] RU tools (PR #26): `/ru/tools`, `/ru/tools/profit-per-mile`, `/ru/tools/new-mc-checklist`, `/ru/tools/compliance-alerts`, with hreflang pairs. Carrier lookup stays EN.
- [ ] RU versions of guides. Author pages (E-E-A-T).
- [ ] Organization `sameAs` once social and Google Business Profile URLs exist.

## Verification recipe

```bash
npm run lint && npm run typecheck && npx vitest run
NEXT_PUBLIC_SITE_URL=https://truckerhq.us NEXT_PUBLIC_INDEXABLE=true npm run build
npx playwright test
```

Migration check:
1. `docker run postgres:17-alpine`.
2. Create the roles `anon`, `authenticated` and `service_role`.
3. Give `service_role` `bypassrls`.
4. Run the SQL twice.
