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
Lead-ul este **`[TruckerHQ] - Cloud code`**. PC-ul are RAM puțin, iar proprietarul lucrează des de pe telefon. Sesiunile locale se deschid doar pentru pași care cer PC-ul. Regula completă: `~/.claude/rules/sesiuni-lead.md`.

| Sesiune | Unde | Rol |
|---|---|---|
| `[TruckerHQ] - Cloud code` | cloud | lead: sesiunea implicită pentru proprietar; scrie codul, folosește subagenți, face review și merge pe rând cu CI verde |
| `[TruckerHQ] - Local code` | PC, la nevoie | doar pași care cer PC-ul: `.env` și secrete, CLI-uri logate (Supabase, Cloudflare, Hostinger), `../assets`, verificare în browser, deploy |
| `[TruckerHQ] - Local UI UX` | PC, la nevoie | design cu preview și verificare vizuală locală |

- O sesiune din cloud nu poate trimite mesaje sesiunilor locale. Puntea este `docs/STATUS.md`. Lead-ul scrie în **„Needs local”** ce trebuie făcut pe PC. Sesiunea locală face exact acel pas, îl marchează ca rezolvat și îi raportează lead-ului prin SendMessage sau prin PR, apoi se închide.
- Totul trece prin lead. Executanții nu-l întreabă pe proprietar. O sesiune din cloud blocată deschide un PR draft cu secțiunea „Întrebări pentru lead”.
- Executanții nu fac merge, release sau deploy și nu modifică `CLAUDE.md`.
- Nimic important nu rămâne doar pe PC: fiecare lucrare stă pe un branch împins pe GitHub (WIP comis și împins des), iar regulile stau în repo.
- Verificările grele (build, e2e, toate testele) rulează pe CI, nu local.
- Secretele nu intră în repo. O sesiune din cloud lucrează fără `.env`, deci site-ul rulează pe date de exemplu.

## Mai mult
- `README.md`, `docs/STATUS.md`
- Unealta internă de leaduri e în `D:\CODE\dispatch-leads`.
