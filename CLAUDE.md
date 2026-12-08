@AGENTS.md

<!-- baza-proiect v1 -->
# Trucker HQ — bază proiect

| | |
|---|---|
| Proiect Claude | Business · Truck Dispatch |
| Repo | adry999/truckerhq |
| Trunk | `main` |
| Folder | `D:\CODE\truckerhq` |

## Ce e
Dispatch cu tarif fix, joburi CDL, angajare șoferi și unelte gratuite pe date FMCSA, pentru owner-operators și flote mici din SUA. Engleză și rusă (`/ru`).

## Stack
Next.js 16 (App Router), React 19, TypeScript, Tailwind 4, Supabase, Vitest, Playwright.

## Comenzi
- `npm run dev`: server local
- `npm run lint && npm run typecheck && npm test`: verificări
- `npm run test:e2e`: browser, port 3100
- `npm run check:placeholders`: valori de exemplu rămase în UI

## Deploy și mediu
Domeniu planificat truckerhq.us. Hosting: Hostinger Node.js în spatele Cloudflare. Fără variabile de mediu site-ul merge cu date de exemplu și `noindex`.

## Reguli
- Răspunde și scrie documentația în română, direct și concis.
- Structura `D:\CODE` (vezi `D:\CODE\README.md`): worktree-uri doar în `../wt/<task>`, loguri și output de verificări în `../logs`, materiale client în `../assets`.
- Nu comite `.env*` cu valori reale. Orice variabilă nouă merge și în `.env.example`.
- Cod modular, componente reutilizabile, fără aspect de cod generat de AI.
- Înainte de a raporta „gata”: rulează comenzile de verificare de mai sus.

## Sesiuni și lucru de pe telefon
Proprietarul lucrează des de pe telefon, iar o sesiune din cloud nu vede nimic din ce e doar pe PC. Tot ce contează trebuie deci să fie pe GitHub.

| Sesiune | Rol |
|---|---|
| `[TruckerHQ] - Local code` | lead: primește cererile, decide, face review și merge pe rând |
| `[TruckerHQ] - Local UI UX` | tot designul aplicației (UI, tokenuri, layout) |
| `[TruckerHQ] - Cloud code` | sarcini de sine stătătoare; merge și cu PC-ul oprit; poate folosi subagenți |

- Totul trece prin lead. Executanții nu-l întreabă pe proprietar: întrebările și blocajele merg la lead. O sesiune din cloud nu poate trimite mesaje: deschide un PR draft cu secțiunea „Întrebări pentru lead” și se oprește.
- Executanții nu fac merge, release sau deploy și nu modifică `CLAUDE.md` sau `docs/STATUS.md`.
- Nimic important nu rămâne doar pe PC: fiecare lucrare stă pe un branch împins pe GitHub (WIP comis și împins des), iar deciziile și regulile stau în repo, nu în memoria locală.
- `docs/STATUS.md` e starea curentă: ce e unit, ce PR-uri sunt deschise și cine le are, ce așteaptă de la proprietar. Lead-ul îl actualizează la sfârșitul fiecărei lucrări. O sesiune nouă, inclusiv din cloud, îl citește întâi.
- Cu PC-ul oprit, proprietarul îi dă sarcini direct sesiunii `Cloud code`. Când PC-ul revine, lead-ul face review la PR-uri și merge.
- Secretele nu intră în repo. O sesiune din cloud lucrează fără `.env`, deci site-ul rulează pe date de exemplu.

## Mai mult
- `README.md`, `docs/STATUS.md`
- Unealta internă de leaduri e în `D:\CODE\dispatch-leads`.
