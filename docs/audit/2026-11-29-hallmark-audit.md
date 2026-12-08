# Hallmark audit — truckerhq

Data: 2026-11-29. Mod: `audit` (doar raport, niciun fișier de proiect modificat).
Gen: modern-minimal. Scope: page pentru toate paginile publice; scope app rulat separat, dar proiectul nu are ecrane după login (vezi Limite).
Render: neexecutat (fără dev server). Gate-urile R sunt neverificate sau judecate din sursă.

Comenzi sloplint (cwd = scratch `D:\Temp\claude\11207017c35df97d\13327560-1137-48b0-8463-c413b768d0bd\scratchpad\truckerhq`, fără `--render/--before/--url/--kept`):

```
node C:/Users/PCC/.claude/skills/hallmark/scripts/sloplint.mjs D:/CODE/truckerhq/main/src --genre modern-minimal [--json]
node C:/Users/PCC/.claude/skills/hallmark/scripts/sloplint.mjs D:/CODE/truckerhq/main/src --genre modern-minimal --scope app [--json]
```

Rezultate brute în scratch: `sloplint-page.txt/.json`, `sloplint-app.txt/.json`.

## Citirea

1. **Pentru ce e:** camionagii (owner-operatori, carrieri noi cu MC) și șoferii CDL, în engleză și rusă. Acțiunea unică: verifică un carrier/broker după DOT/MC (câmpul din hero), cu dispatch-ul la preț fix săptămânal ca a doua acțiune.
2. **Ce funcționează și rămâne:** tokenii de culoare sunt declarați la `:root` și expuși în `@theme` (`src/app/globals.css:3-26`), `:focus-visible` global pe toate controalele (`globals.css:70-78`), skip link (`RootDocument.tsx:60`), tipografie condensată de afiș care se potrivește domeniului (Barlow Condensed + Inter), ținte tactile de 44-60px, structură feature-first curată, copy concret în loc de slogane.
3. **Ce pare generat (cele mai rele):** 67 (104 hituri: majuscule cu tracking pe etichete, butoane, badge-uri, eyebrow-uri), 48 (191 culori literale în clase Tailwind, aproape toate dublează tokeni deja existenți), 46a (3 citate de șoferi, scor „86" și „Last checked 2 min ago" pe un carrier demo, în hero), plus eyebrow-uri (54) pe aproape fiecare secțiune și placeholder-e `$XXX` / `Dispatcher Name` / `20XX` rămase în pagini.
4. **Ce e stricat:** nimic care blochează utilizarea. Probleme reale: `animate-pulse` fără `motion-reduce` (27), 6 `<svg>` fără `aria-hidden` (33), `overflow-x: clip` lipsă pe `html`/`body` (34), prețul `$XXX` și datele „About" (`XXXXXXX`) încă placeholder pe paginile publice.

## Pagini / ecrane

Framework: Next.js 16.4.3 App Router + Tailwind 4 (`package.json:19,39`). Fonturi prin `next/font/google` (`src/components/RootDocument.tsx:1-43`): Barlow Condensed 700/800 (display), Roboto Condensed doar cyrillic (fallback), Inter 400-700 (corp), Overpass 800/900 (doar logo). Paletă: asphalt `#16181B`, offwhite `#F7F7F5`, green `#0E5C3A`, amber `#F2A900` + 17 tokeni derivați (`globals.css:3-26`). Nu există `design.md` în rădăcină (există `docs/design/*.dc.html`, exclus din audit). Primul rând al CSS nu are ștampila Hallmark (gate 20).

Toate rutele de mai jos sunt publice. Nu există layout cu autentificare, `/dashboard`, `/login` sau `/account` (în `src/app/` doar `api/`, `(en)/`, `ru/`).

| Rută | Fișier | Tip |
|---|---|---|
| `/` | `src/app/(en)/page.tsx` (`features/home/ui/HomePage.tsx`) | page |
| `/dispatch`, `/dispatch/[service]` | `(en)/dispatch/page.tsx`, `[service]/page.tsx` | page |
| `/dispatch/start` | `(en)/dispatch/start/page.tsx` (wizard, `features/dispatch/ui/start-wizard/`) | page cu formular (poate fi tratat ca app) |
| `/pricing` | `(en)/pricing/page.tsx` -> `app/_pricing/PricingPage.tsx` | page |
| `/jobs`, `/jobs/[slug]`, `/jobs/russian-speaking` | `(en)/jobs/...` | page (JobsBoard = tool-like) |
| `/hire-drivers` | `(en)/hire-drivers/page.tsx` | page |
| `/carriers`, `/carriers/[state]` | `(en)/carriers/...` | page |
| `/tools` | `(en)/tools/page.tsx` -> `app/_tools/ToolsHub.tsx` | page |
| `/tools/carrier-lookup` (+ `/search`, `/[slug]`) | `(en)/tools/carrier-lookup/...` | page (search/slug = tool-like) |
| `/tools/profit-per-mile` | `(en)/tools/profit-per-mile/page.tsx` | tool (cel mai apropiat de app) |
| `/tools/compliance-alerts`, `/tools/new-mc-checklist` | `(en)/tools/...` | page / tool |
| `/guides`, `/guides/[slug]` | `(en)/guides/...` | page |
| `/about`, `/claim`, `/privacy`, `/terms`, `/sms-terms` | `(en)/...` | page |
| `/ru/...` (home, dispatch, jobs, pricing, tools) | `src/app/ru/...` | page (aceleași componente, copy RU) |
| 404 / eroare | `(en)/not-found.tsx`, `(en)/error.tsx`, `global-error.tsx` | page |

## Sumar

Sloplint pe `src/` (225 fișiere; include 3 fișiere de test/OG: `Analytics.test.tsx`, `apple-icon.tsx`, `useFormSubmit.test.tsx`, `compliance-alerts/opengraph-image.tsx`, care sunt false pozitive, vezi WARN/Limite).

| Scope | Floor FAIL | Reflex | WARN | Finish |
|---|---|---|---|---|
| page | 313 | 1 | 9 | 0 (F-checks nu au ieșit în sloplint) |
| app | 313 | 1 | 1 | 0 |

Diferența page/app = cele 8 WARN 58 (buget de cuvinte/hero), sărite în scope app. Practic, ~310 FAIL reale după eliminarea celor 3 din fișiere non-UI.

FAIL pe gate (page): 48 = 191, 67 = 104, 33 = 6, 63 = 4, 19 = 4, 34 = 2, 27 = 1, 20 = 1.

## Floor (FAIL)

**48 — culoare/font literal în afara tokenilor. 191 în 67 fișiere (fix mecanic).**
Valorile sunt clase Tailwind arbitrare `text-[#HEX]` care dublează tokeni existenți: `#4B5058` (40x = `ink-2`), `#D4D6DA` (25x = `on-dark`), `#AEB2B8` (25x = `on-dark-muted`), `#3F444B` (24x = `ink-3`), `#DCE6E0` (21x = `on-green-muted`), `#ECEDEA` (15x = `divider`), `#F2A900` (8x = `amber`), `#EEEFEC` (8x = `surface-muted`), `#C9CBCF` (7x = `on-dark-soft`), `#8A8F98` (7x = `faint`). Mai sunt `rgba(22,24,27,.95)` în scrim-urile de hero și `rgba(247,247,245,.55)` în `Logo.tsx`, fără token.
Exemple:
- `src/features/home/ui/HomeHero.tsx:30` `text-[#D4D6DA]`; `:61` `text-[#AEB2B8]`; `:62-63` `text-[#C9CBCF]`
- `src/features/home/ui/HomeTeam.tsx:9` `text-[#3F444B]`, `:16` `text-[#4B5058]`
- `src/features/home/ui/HomeQuotes.tsx:24` `border-[#9CA0A8]`, `text-[#3F444B]`
- `src/features/home/ui/HomePricing.tsx:18,22` `text-[#C9CBCF]`, `text-[#D4D6DA]`, `:46` `text-[#DCE6E0]`
- `src/components/Logo.tsx:20-23` `bg-[rgba(247,247,245,.55)]`
Fix: înlocuiește cu utilitarele existente (`text-ink-2`, `text-on-dark`, ...); adaugă 2 tokeni pentru scrim și pentru alb 55% în `:root`. `apple-icon.tsx` (2 hituri) e legitim: ImageResponse nu vede CSS, se ignoră.

**67 — etichetă în majuscule cu tracking (house rule). 104 în 55 fișiere.**
Este vocea de afiș a brandului (Barlow uppercase + `tracking-[.05em..16em]`), deci atinge butoane, badge-uri, etichete, nav, table heads.
- `src/shared/ui/Button.tsx:24` uppercase + tracking 0.05em în stringul `cx()` (propagă în tot site-ul)
- `src/shared/ui/Badge.tsx:22`, `FilterChips.tsx:32,39`, `MobileCtaBar.tsx:36,42`
- `src/features/home/ui/HomeTools.tsx:12` badge „FREE" tracking .08em; `:15` `TOOLS...` tracking .16em; `:19` link `uppercase tracking-[.04em]`
- `src/features/home/ui/HomePricing.tsx:10,29` și `HomeHero.tsx:27,54` (butoane CTA majuscule + tracking)
- `src/features/carriers/ui/lookup/CarrierResultRow.tsx:33` badge de status `tracking-[.08em]`
Fix: în `Button.tsx`, `Badge.tsx`, `FilterChips.tsx` și `MobileCtaBar.tsx` scoate `uppercase` și `tracking-*` (5 fișiere acoperă mare parte din cele 104); etichetele devin Inter sau Barlow, sentence case, un pas mai mici, netracked. Titlurile mari uppercase fără tracking nu intră sub 67.

**33 — `<svg>` fără `aria-hidden`/`aria-label`. 6.**
`src/features/home/ui/HomeHero.tsx:38`, `HomeDispatch.tsx:31,56`, `src/app/_tools/ToolsHub.tsx:10`, `src/components/NotFoundContent.tsx:26`, `src/features/carriers/ui/lookup/LookupSearchBox.tsx:33`. Fix: `aria-hidden="true"` (iconițe decorative lângă text).

**63 — punctuație de șablon. 4.**
- `src/components/LegalDocLayout.tsx:59` săgeată lipită de link
- `src/features/guides/ui/FeaturedGuideBody.tsx:28` șir meta cu `·`
- `src/features/jobs/ui/JobDetail.tsx:93,98` șir meta cu `·`
Mai apar în copy (judecat, nu în sloplint): `home-copy.ts:98` „Dispatch · CDL jobs · Free carrier tools", `:93` `DOT 3412897 · Authorized · Insured`, `All tools →`, `Open →`, `See all jobs →` (`:131,151,165`). Fix: virgulă sau propoziție în loc de `·`; link fără `→`.

**19 — liniuță în copy. 4.** `LookupLanding.tsx:64` (–), `AboutContact.tsx:43` (–), `GuideArticle.tsx:47` (—), `GuideBody.tsx:100` (—). Fix: virgulă/două puncte/paranteze. De verificat și `Mon–Sun` (`home-copy.ts:98`), care e interval de date și probabil legitim.

**34 — `overflow-x: clip` lipsă pe `html` și `body`. 2** (un hit real: `globals.css`; celălalt e `Analytics.test.tsx`, fals). `globals.css:69-72` are doar `background` și `color` pe `body`. Fix: `html, body { overflow-x: clip; }`. Atenție: `FilterChips.tsx:30` și `GuideBody.tsx:50` folosesc `overflow-x-auto` local (corect, nu se atinge).

**27 — animație fără fallback reduced-motion. 1.** `src/app/(en)/tools/carrier-lookup/search/lookup-search.tsx:28-31` patru `animate-pulse` fără `motion-reduce:animate-none`. Nu există nicio regulă `prefers-reduced-motion` în proiect (grep).

**20 — lipsește ștampila Hallmark pe primul rând din CSS.** `src/app/globals.css:1`. Se rezolvă la orice pas de polish/restyle, nu e o problemă de design.

## Reflex

**26b — nicio stare `:active`. 1** (`src/app/(en)/tools/compliance-alerts/opengraph-image.tsx:1`, fals pozitiv: e imagine OG). Mesajul real: în tot proiectul nu există stilizare `:active` pe butoane/linkuri; sloplint o raportează doar pe acest fișier. De confirmat în render (neexecutat).

## WARN

| Gate | Loc | Verdict |
|---|---|---|
| 58 | `carriers/page.tsx:26` (paragraf hero 26 cuvinte) | CONFIRMAT: peste 12 cuvinte. |
| 58 | `compliance-alerts/page.tsx:33` (28 cuvinte) | CONFIRMAT. |
| 58 | `profit-per-mile/page.tsx:39` (19 cuvinte) | CONFIRMAT. |
| 58 | `LookupLanding.tsx:20` (h1 9 cuvinte) și `:25` (15 cuvinte) | CONFIRMAT. |
| 58 | `AboutHero.tsx:11` (26 cuvinte) | CONFIRMAT. |
| 58 | `HireDriversHero.tsx:21` (h1 9 cuvinte) și `:26` (18 cuvinte) | CONFIRMAT. |
| 70 | `src/shared/hooks/useFormSubmit.test.tsx:1` | DISMISSED: e un test, nu o formă care răspunde „Sent". Mesajul „SENT" din `ApplyForm.tsx:41-45` merită totuși verificat că trimite într-adevăr (neverificat, vezi Limite). |

Notă: scope app sare WARN 58 (nu are hero), de aceea apare 1 WARN acolo.

## Judecată (J / R/J)

**46a — metrici/mărturii inventate (verify with owner).**
- `src/features/home/data/home-copy.ts:187-208` trei citate de șoferi cu nume și rol („Ion R., Owner-operator, 2 trucks · IL", „Sergei M.", „Mike D."), randate în `HomeQuotes.tsx:5-33` cu avatar gol. Dacă nu sunt mărturii reale și autorizate: Floor, de scos sau înlocuit.
- `HomeHero.tsx:60-71` card „Last checked 2 min ago / Carpathian Freight / DOT 3412897 · Authorized · Insured / Health Score 86": carrier demo prezentat ca dovadă live în hero. Datele vin din `features/carriers/data/carriers.ts:5` (date de exemplu). Dacă e un exemplu, etichetat explicit „Exemplu"; „2 min ago" e o afirmație falsă.
- `HomePricing.tsx:18,28` `$XXX` (preț) lângă `$800`/`$640` din comparația „10% / 8% dispatcher" pe un „$8,000 gross"; `GrossComparison.tsx` are același tipar. Calcul ilustrativ, de etichetat ca exemplu.
- `features/jobs/data/jobs.ts:3-6` joburi cu companii și salarii (`Iron Horse Hauling`, `$0.90/mi`, `Carpathian Freight LLC`): de confirmat că sunt reale sau marcate ca exemplu înainte de lansare.

**Placeholder-e în producție (rulează `scripts/check-placeholders.mjs`, care le prinde doar la build indexabil).** `$XXX`: `HomePricing.tsx:18,28`, `DispatchHero.tsx` (cardul de preț), `HireDriversPlans.tsx`, `GrossComparison.tsx`. `Dispatcher Name` x3 în `home-copy.ts:137-139` (cu casete foto goale `HomeTeam.tsx:13`, `bg-border`, ceea ce e gate 68, „wireframe page"). `20XX · City, ST` în `home-copy.ts:98` și `contact/data/about.ts:7-9`.

**54 — eyebrow.** `HomeHero.tsx:27-29` `{c.eyebrow}` = „Dispatch · CDL jobs · Free carrier tools" (tracking .12em, amber), repetat ca tipar: `HomeTools.tsx:15-17` („TRUCKER HQ TOOLS"), `HomePricing.tsx:10` („DISPATCH PRICING"), `HomePricing.tsx:29` („EXAMPLE · $8,000 GROSS A WEEK"), `ProfitResults.tsx` (`t.eyebrow`), `LookupLanding.tsx:16` și `profit-per-mile/page.tsx:32`. Câmpuri `eyebrow` în 12 locuri doar în `home-copy.ts`, 9 în `dispatch-copy.ts`. Test: ștergi linia și nu pierzi nimic în afară de un nume de secțiune. Fix: elimină sau înlocuiește cu un fapt.

**58 — buget de cuvinte.** Hero-ul homepage: h1 de 8 cuvinte („Truck dispatch that picks up at 3 a.m.", peste 7) și paragraf de 3 propoziții și 28 de cuvinte (`home-copy.ts:97-98`) + eyebrow + formular + card de status. Mult peste „titlu, o propoziție, acțiuni". Homepage-ul are 10 secțiuni lungi (`HomePage.tsx:17-28`) cu FAQ de 5 întrebări, dispatch cu 6 puncte, pași, echipă, citate; mult peste ~80 de cuvinte pe ecran. Hero secundare (`HireDriversHero`, `LookupLanding`, `carriers/page`, `AboutHero`) depășesc și ele (vezi WARN).

**44b — fold.** Din marcaj: hero-ul homepage are `md:py-24` + eyebrow + h1 cu `lg:text-8xl` pe `leading-[0.9]` + paragraf + formular + card de status; probabil depășește 800px la 1280 înălțime și împinge cardul „Last checked" sub fold. Neverificat fără render.

**47a — fereastră de browser desenată.** Nu s-a găsit (grep fără hit-uri pentru bară de fereastră/puncte de macOS).

**Gradient violet-albastru (2a).** Nu există. Gradientele sunt scrim-uri întunecate peste foto (`HomeHero.tsx:21`, `DispatchHero.tsx:20`, `HireDriversHero.tsx:19`, `StateHero.tsx:31`) și benzi de „road-line" amber (`globals.css:80-86`, `HomeSteps.tsx:8`, `DispatchSteps.tsx:8`, `HireDriversProcess.tsx:25`, `LookupLanding.tsx:75`).

**Puncte de status decorative (63).** Decorative: `ApplyForm.tsx:45` („SENT"), `HireDriversProcess.tsx:65` („CHECKED"), `choices.tsx:50` (radio, legitim). Cu sens de stare (legitime dacă textul alăturat nu dă singur starea): `CarrierResultRow.tsx:35`, `ProfileHeader.tsx:26`, `ProfitResults.tsx:72` — acolo punctul dublează un badge cu text, deci e decorativ în practică.

**Card-in-card (4).** `HomePricing.tsx:37-38` (panou verde `p-1.5` cu cadru interior, intenționat ca „cartelă", dar e un cadru în cadru), `DispatchHero.tsx:42-43` la fel (`rounded-[10px] bg-green p-1.5` + `rounded-md border-[1.5px]`). `HomeHero.tsx:49-52` formular `border-[3px]` cu câmp și buton în interior. Verdict: tiparul „cartelă dublă" apare de 2+ ori; de redus la un singur nivel.

**Emoji ca iconiță (30a).** Nu s-au găsit în sursă (grep limitat de codarea Windows; verificare manuală pe componentele principale fără hit-uri). Iconițele sunt SVG inline (`shared/ui/icons.tsx`).

**Focus (26a/15).** Regulă globală `:focus-visible` cu contur verde de 2px (`globals.css:70-78`). Atenție: `Field.tsx:7` și `HomeHero.tsx:46` folosesc `outline-none`; câmpurile din `HomeHero` stau într-un `<div>` cu `border-[3px] border-amber`, fără stare de focus proprie vizibilă pe containerul-pastilă (contururile `input:focus-visible` rămân, dar `outline-none` utilitar are specificitate mai mică decât selectorul de tip, deci regula globală câștigă, cum spune comentariul din `globals.css:63-66`). De confirmat în render.

**Reduced motion (27/62).** Nicio regulă `prefers-reduced-motion`; singura animație e `animate-pulse` (vezi 27). Nu există reveal-uri la încărcare, deci conținutul e vizibil cu scripting oprit.

**Overflow (34/50).** Fără `100vw` în layout (doar `sizes="100vw"` la `next/image`, legitim). `overflow-x-auto` local la `FilterChips.tsx:30` și `GuideBody.tsx:50` (tabel), corect. Grilele cu imagini folosesc `fill` în containere cu aspect; `minmax(0,1fr)` neverificat în clasele `grid-cols-*` (Tailwind le generează ca `repeat(n, minmax(0, 1fr))`, deci OK).

**Stări (app/tool).** Există skeleton de încărcare (`lookup-search.tsx:25-32`, `aria-busy`), `EmptyState.tsx` (text + fără acțiune de umplere: doar „p-10 text-center"), `error.tsx`/`global-error.tsx`/`not-found.tsx`. `EmptyState` nu oferă acțiunea care umple starea. Stări de eroare pe câmpuri: `aria-[invalid=true]:border-red` (`Field.tsx:7`) și focus mutat pe mesaj (`form-bits.tsx:19-23`), bine. Starea `:active` lipsește (vezi 26b).

**Tabele.** Lista de carrieri e o grilă de `<span>` (`CarrierResultRow.tsx:28-40`), nu `<table>`; coloane ascunse pe mobil cu `hidden md:block`. Compromis acceptabil, dar fără semantică de tabel. `GuideBody.tsx:50` are un tabel real cu `overflow-x-auto`.

**Șablon general (anatomie 85).** Succesiunea homepage: hero cu formular + foto, rând de fapte, card de serviciu + 2 carduri mici, grilă de 4 unelte, 3 pași, preț pe fundal întunecat, joburi, echipă, citate, FAQ. Este tiparul standard „SaaS/servicii", cu secțiuni de aceeași greutate. Singurul element propriu: formularul de căutare de carrier din hero și banda `road-line`. Semnătura (acțiunea pentru care e cunoscut produsul) există, dar e îngropată sub un card demo.

## Adâncimea recomandată

**Polish** reglează aproape tot ce e mecanic și ieftin:
- 48: 191 culori literale -> tokeni existenți (căutare și înlocuire sigură); 2 tokeni noi pentru scrim și alb 55%.
- 67: scoate `uppercase` și `tracking-*` din 5 componente comune (`Button`, `Badge`, `FilterChips`, `MobileCtaBar`, `Logo`-adiacente) și din cele ~50 de fișiere de feature.
- 33, 19, 63, 34, 27, 20: atribute și clase punctuale (cel mult 20 de linii în total).
- 54: ștergerea eyebrow-urilor.
- Placeholder-e `$XXX` și `Dispatcher Name`: de completat de proprietar, nu de design.

**Restyle** doar dacă se vrea limbajul vizual simplificat (modern-minimal): ar înlocui vocea de afiș (Barlow uppercase peste tot) cu o ierarhie în sentence case și ar elimina cartelele duble verde/alb. Este decizia de brand, nu defect.

Ce doar **full** (recompunere) ar rezolva: succesiunea de secțiuni a homepage-ului (anatomie stock, 10 secțiuni, bugetul de cuvinte pe ecran), hero-ul cu card demo sub fold, și faptul că mărturiile, echipa și joburile sunt conținut de umplere. Acestea depind mai mult de conținut real decât de design.

Recomandare: **polish** acum (rezolvă ~95% din FAIL), apoi restyle opțional pentru 54/58 pe homepage după ce proprietarul confirmă citatele (46a) și completează placeholder-ele.

## Limite

- Fără render: gate-urile R (fold la 1280/1440/1920, contrast efectiv, hover/active, dimensiuni controale, overflow real, text-wrap) sunt judecate din sursă sau neverificate. Sloplint a rulat cu `render: off`.
- Nu există ecrane de aplicație autentificate în `src/` (nicio rută de login/dashboard); scope app a fost rulat pe același `src/`, deci cele două rulări diferă doar prin WARN 58. Starea cu date reale (carrier real, contul „claim") nu s-a putut vedea.
- Nu s-au citit toate cele ~40 de pagini: s-au citit complet homepage-ul (hero, tools, pricing, team, quotes, facts), hero-ul de dispatch, componentele `shared/ui` principale și fișierele de copy. Paginile `guides`, `jobs/[slug]`, `carriers/[state]`, `/ru/...` s-au acoperit doar prin sloplint și grep.
- Hituri în fișiere non-UI (`*.test.tsx`, `apple-icon.tsx`, `opengraph-image.tsx`) sunt incluse în numărătoare, dar identificate ca false pozitive (3 FAIL, 1 REFLEX, 1 WARN).
- Nu s-a verificat dacă `ApplyForm` și formularele „SENT" posteaza efectiv la un endpoint (gate 70).
- Gate-urile de repetiție 8 și 32 (necesită `.hallmark/log.json`) nu au putut fi evaluate; proiectul nu are istoric Hallmark.
- Directoarele `wt/`, `portfolio/`, `docs/`, `tests/`, `scripts/`, `supabase/` ignorate, cum s-a cerut (singura excepție: `scripts/check-placeholders.mjs` citit pentru context).
