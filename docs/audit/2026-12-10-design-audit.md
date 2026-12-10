# Audit design UI/UX — 2026-12-10

Domeniu: tot ce e pe `main` la `3e3362b` (după #31 și #32). Compară codul cu referințele de design din `docs/design/*.dc.html` și verifică punctele rămase deschise din auditurile anterioare (`2026-10-28/ui-ux.md`, `2026-11-14/ui-ux-visual.md`, `2026-11-29-hallmark-audit.md`).

Metodă:
- Trei audituri de cod, doar citire, rulate pe Fable 5.2, câte unul pe felie: design system (DS), marketing și funnel (MK), unelte și conținut (PR).
- O trecere în browser pe un server dev local, la 320, 375 și 1280 px, în EN și RU.
- Fiecare constatare citează un fișier și o linie. „Verificat” înseamnă văzut în browser.

Severitate:
- **P0**: stricat sau pică accesibilitatea.
- **P1**: utilizatorii observă sau costă lead-uri.
- **P2**: finisaj.
- **P3**: de dorit.

Efort: S = sub 1 h, M = o jumătate de zi, L = o zi sau mai mult.

## Top 10

1. **Header-ul se rupe la 320 px.** Butonul de meniu se termină la x = 344, deci pe telefoanele mici meniul nu poate fi deschis. Verificat în EN și RU (vezi V-1).
2. **Inelul de focus e invizibil pe secțiunile închise și verzi.** E un contur verde, 2.21:1 pe asphalt și 1.00:1 pe verde (vezi DS-1).
3. **Fiecare CTA de apel formează `tel:+1XXXXXXXXXX`.** Majoritatea butoanelor de apel din pagini ocolesc și `CallLink`, deci `call_click` nu e urmărit (vezi MK-1, MK-2).
4. **„One flat price” e promis peste tot, fără cifră și fără pasul următor.**
   - Hero-ul de pricing nu are CTA.
   - Comparațiile din home și dispatch arată doar cât costă concurența.
   - Remediere: spune vizitatorului că prețul se comunică într-un apel de 10 minute și pune în fiecare bloc un CTA „Get my price” (vezi MK-3, MK-4, MK-5, MK-22).
5. **Text de consimțământ contradictoriu.**
   - În wizard și în formularul de aplicare la job, paragraful spune „you agree to texts”, apoi o bifă opțională spune că SMS-ul „not a condition”.
   - Linkurile legale din același tab, din wizard, șterg formularul.
   - Cere review juridic (vezi MK-7, MK-8, PR-8).
6. **Căutarea de carrier poate returna carrier-ul greșit.**
   - Un număr MC de 5–7 cifre, singur, e căutat ca număr DOT (`fmcsa.ts:163`).
   - Chip-ul MC schimbă doar placeholder-ul.
   - O eroare FMCSA arată carrieri de exemplu, nu o eroare (vezi PR-1, PR-2).
7. **10 din cele 11 ghiduri din `/guides` deschid un schelet „în curs de scriere”** (vezi PR-4).
8. **Fundături.**
   - Home se termină cu FAQ.
   - Cardurile de joburi pe oraș duc toate la `/jobs`.
   - Rândurile din căutarea live nu au pas următor.
   - Panourile de succes nu au pas următor (vezi MK-9, PR-3, PR-5, PR-21).
9. **Funnelul rus cade în engleză.**
   - `/ru/jobs` duce la pagini de job în engleză și la formularul de aplicare în engleză.
   - Home RU trimite la uneltele EN.
   - Formulările RU diferă de la pagină la pagină (vezi PR-7, MK-14, MK-17).
10. **Două sisteme de butoane.**
    - `Button` e cu majuscule doar la început de propoziție (din #32), vreo 16 CTA-uri făcute de mână sunt cu majuscule, iar ambele apar pe aceeași pagină. Verificat pe `/dispatch`: hero-ul spune „See packages”, cardurile de pachete „START STARTER MC”.
    - Designul cere majuscule. Decizia aparține proprietarului (vezi DS-2, MK-25).

## Verificat în browser (dev local, 2026-12-10)

| ID | Sev | Unde | Ce | Remediere |
|---|---|---|---|---|
| V-1 | P0 | `components/SiteHeader.tsx` (rândul mobil) | La 320 px elementele din header cer 344 px: logo 12–171, lang 179–244, call 250–294, menu 300–344. Butonul de meniu e tăiat, în EN și RU. | Sub 360 px, ascunde iconul de apel (bara CTA mobilă are deja Call) sau micșorează logo-ul. |
| V-2 | P1 | `features/dispatch/ui/landing/DispatchCta.tsx:15-26` | La 320 px ambele butoane CTA se termină la x = 330. Textul RU „Звонок (XXX) XXX-XXXX” depășește înălțimea de 56 px (60 față de 56). La 375 px e în regulă. | `w-full sm:w-auto sm:min-w-[280px]`, `min-h-[60px]`, `text-xl` (la fel ca MK-13). |
| V-3 | P2 | global | Salturile la ancore (`#pricing`) aterizează sub header-ul sticky, care ascunde eyebrow-ul secțiunii. | `html { scroll-padding-top: 5rem }` (la fel ca DS-17). |
| V-4 | P2 | text display RU | Litere latine și cifre se randează în Barlow, chirilica în Roboto Condensed. În „1 НЕДЕЛЯ” și „В 3 ЧАСА” cifra pare mai mare decât literele. | Pentru RU, setează cifrele în fontul chirilic sau aliniază dimensiunile cu `size-adjust`. |
| V-5 | P2 | `components/SiteHeaderMobileMenu.tsx:57` | Butonul meniului mobil RU are eticheta „Menu” (engleză). | Localizează (la fel ca DS-12). |
| V-6 | P2 | `features/guides/ui/GuideArticle.tsx:44` | O casetă gri 16:9 mare și goală stă sub fiecare titlu de ghid pe mobil. | Scoate-o până există imagini reale (la fel ca PR-22). |
| ok | | `/`, `/ru`, `/ru/dispatch`, `/dispatch/start`, `/ru/pricing`, `/hire-drivers`, `/carriers/texas` | Fără overflow orizontal la 375 px. Chip-urile din `/jobs` derulează în propriul rând `overflow-x-auto`, cum e intenționat. | |
| ok | | punctele din #32 | Exemplul de pricing din home, cardul din hero-ul dispatch („ДИСПЕТЧИНГ КОРОТКО”), aside-ul wizardului („КАК ВЫ ПЛАТИТЕ”) și byline-ul ghidului fără avatar se citesc corect la 375 px. | |
| nereprodus | | DS-3, DS-4 | Butonul de apel din meniul RU (52/52 px) și eticheta chip-ului „ОБОРУДОВАНИЕ” (92/92 px) încap la 375 px. Sunt la limită: reverifică la 360 px. | |

## Design system (DS)

| ID | Sev | Fișier:linie | Problemă | Remediere | Efort |
|---|---|---|---|---|---|
| DS-1 | P0 | `app/globals.css:79-82` | Contur de focus verde: 2.21:1 pe asphalt, 1.00:1 pe verde. | Inel dublu: `outline: 2px solid var(--color-offwhite); box-shadow: 0 0 0 4px var(--color-asphalt)`. | S |
| DS-2 | P1 | `shared/ui/Button.tsx:12,23`; CTA-uri făcute de mână în `SiteHeader.tsx:97`, `SiteHeaderMobileMenu.tsx:111,117`, `ErrorContent.tsx:26,32`, `NotFoundContent.tsx:23`, `DispatchCta.tsx:18,24`, `HomeDispatch.tsx:40`, `JobsSearchForm.tsx:26` | Două sisteme de butoane: 5 înălțimi, 5 raze, litere mixte. | Proprietarul alege forma literelor. Apoi pune-o în `buttonClass`, adaugă dimensiunea `xl` (60 px) și `block`, și înlocuiește butoanele făcute de mână. | M |
| DS-3 | P1 | `components/SiteHeaderMobileMenu.tsx:111,117` | `h-14` fix cu text de apel RU de 22 px cu majuscule, la limită (vezi rândul V). | `min-h-14 py-2 leading-tight text-xl`. | S |
| DS-4 | P2 | `shared/ui/FilterChips.tsx:30` | Eticheta `w-[92px]` abia încape „ОБОРУДОВАНИЕ”. | `min-w-[92px] whitespace-nowrap pr-1`. | S |
| DS-5 | P1 | `app/globals.css:16` | `--color-input-border` are 2.62:1 pe alb; controalele cer 3:1. | `#8a8f98` (3.25:1). | S |
| DS-6 | P1 | `features/compliance/ui/NewMcAudit.tsx:11` | Eyebrow amber pe alb, 2.01:1. | `text-grey`. | S |
| DS-7 | P1 | `components/SiteFooter.tsx:52-65`, `LegalDocLayout.tsx:59-63`, `NotFoundContent.tsx:43-45` | Linkuri de 13 px cu zone de atingere de circa 20 px. | `inline-flex min-h-11 items-center`. | S |
| DS-8 | P2 | `shared/ui/Field.tsx:7` | Fără culoare de placeholder (implicit circa 3.4:1), fără stil disabled, bordură de eroare 1.5 px (design: 2 px). | `placeholder:text-grey disabled:bg-surface-muted aria-[invalid=true]:border-2`. | S |
| DS-9 | P2 | 37 de eyebrow-uri, ex. `StatusPage.tsx:31`, `HomePricing.tsx:11,29`, `SummaryAside.tsx:21` | Eyebrow-urile folosesc 4 dimensiuni și 4 spațieri între litere. | Un singur `shared/ui/Eyebrow.tsx` (14 px, 700, majuscule, `.14em`, prop `tone`). | M |
| DS-10 | P2 | `shared/ui/Badge.tsx`; 8 pastile „FREE” făcute de mână | Nu există variantă amber plină. | Adaugă `solid` și înlocuiește pastilele. | S |
| DS-11 | P2 | `shared/ui/choices.tsx:83` | `CheckCard` arată starea selectată doar prin culoare. | Arată o iconiță de bifă când e selectat. | S |
| DS-12 | P2 | `components/SiteHeaderMobileMenu.tsx:57,62-66,90` | Etichete aria în engleză pe paginile RU. Iconița de meniu rămâne hamburger și când meniul e deschis. | Localizează etichetele; arată un X când e deschis. | S |
| DS-13 | P2 | `ConsentBanner.tsx:57,64`, `MobileCtaBar.tsx:38,44` | Un al treilea stil de buton. | `buttonClass`. | S |
| DS-14 | P2 | tot `src` | 25 de dimensiuni de font, 9 valori de spațiere între litere, 8 raze. | Scară 12/14/16/18/20/24/30/36/48/60/72 + `--text-data: 15px`. Spațiere .05/.08/.14. `--radius-control: 10px`. | L |
| DS-15 | P2 | `ProfitResults.tsx:8-16`, `status-colors.ts:4-6`, `health-score.ts:3-16`, `ProfileHeader.tsx:56,69`, `JobDetail.tsx:90`, `ToolsHub.tsx:55`, scrim-urile din hero | Au rămas circa 30 de culori literale: `#7A5300`, `#5FD39B`, `#FF7A6B`, `#33373D`, `#E3E4E0`, `#0B4F31` și 4 seturi de alpha pentru scrim. | Tokeni `amber-ink`, `red-tint`, `good-on-dark`, `bad-on-dark`, `track`, `green-hover`; scrim-uri ca `from-asphalt/95 ...`. | M |
| DS-16 | P3 | `shared/ui/Button.tsx` | Fără stare `:active`; disabled doar prin opacitate. | `active:translate-y-px`, o culoare disabled plină. | S |
| DS-17 | P3 | `app/globals.css` | Fără scroll padding (V-3). | `scroll-padding-top: 5rem`. | S |
| DS-18 | P3 | `NotFoundContent.tsx:26`, `ToolsHub.tsx:11`, `HomeHero.tsx:39`, `HomeDispatch.tsx:31,56`, `LookupSearchBox.tsx:33` | SVG-uri decorative fără `aria-hidden`. | Adaugă-l. | S |
| DS-19 | P3 | `EmptyState.tsx:5`, `Card.tsx:5`, `Notice.tsx:8` | Fără slot de acțiune; grosimea bordurii variază (1 față de 1.5 px). | Prop opțional `action`; o singură grosime de bordură. | S |
| DS-20 | P3 | `shared/ui/SmsConsent.tsx:16,22` | Checkbox de 16 px. | `h-5 w-5 accent-green`. | S |

Contrast calculat:

| Pereche | Raport |
|---|---|
| on-dark-muted pe asphalt | 8.35 |
| on-green-muted pe green | 6.30 |
| amber-on-green pe green | 4.99 |
| amber pe alb | 2.01 (niciodată pentru text) |
| grey pe alb | 4.83 |
| faint pe alb | 3.25 (folosit doar pe închis, e în regulă) |
| asphalt pe amber | 8.85 |

## Marketing și funnel (MK)

| ID | Sev | Fișier:linie | Problemă | Remediere | Efort |
|---|---|---|---|---|---|
| MK-1 | P0 | `shared/config/contact.ts:2-3` | Numărul placeholder poate fi format pe tot site-ul. | Cât timp numărul e placeholder, CTA-urile de apel devin „Request a call” / «Заказать звонок» și duc la wizard. | S |
| MK-2 | P1 | `HomePricing.tsx:22`, `DispatchHero.tsx:35`, `DispatchCta.tsx:23`, `ServiceHero.tsx:19`, `HireDriversHero.tsx:36`, `SuccessPanel.tsx:46` | `<a href={PHONE_HREF}>` simplu: aceste apeluri nu sunt urmărite. | `CallLink` cu `placement`. | S |
| MK-3 | P1 | `app/_pricing/PricingPage.tsx:34-52` | Hero-ul de pricing nu are CTA. | „Get my weekly price” / «Узнать мою цену» + Call. Subtitlu: „We quote your flat price on a 10-minute call. It never changes with your gross.” | S |
| MK-4 | P1 | `HomePricing.tsx:29-38` | Exemplul arată doar costul concurenței. | Al treilea rând „Trucker HQ: one flat price, quoted on the call”, plus un CTA „Get my price”. | S |
| MK-5 | P1 | `GrossComparison.tsx:23-26,67` | Rândul „Trucker HQ flat” din design a fost scos (cheia de copy `flat` e nefolosită). | Rând „Same every week” + CTA. | S |
| MK-6 | P1 | `DispatchPricing.tsx:61`, `dispatch-copy.ts:75,101,112` | 4 pachete, toate duc la același wizard, iar alegerea se pierde. „Web & Brand” aterizează pe o întrebare despre trailer. | `?plan=` în payload. Web & Brand merge la `/about#contact`. Adaugă pe fiecare card o linie: „Flat weekly price, quoted by phone”. | M |
| MK-7 | P1 | `CallStep.tsx:61-71`, `start-wizard-copy.ts:112,239` | Paragraful de consimțământ contrazice bifa SMS opțională, iar circa 90 de cuvinte de text juridic stau înaintea butonului. | „We'll call you about this request. See Privacy.” Păstrează bifa pentru SMS. **Review juridic.** | S |
| MK-8 | P1 | `CallStep.tsx:63,67`, `AuthorityStep.tsx:43` | Linkurile din wizard se deschid în același tab și pierd formularul. Linkul checklist-ului e EN pe RU. | `target="_blank"`, href în funcție de locale. | S |
| MK-9 | P1 | `HomePage.tsx:29`, `HomeHero.tsx:33-56` | Home se termină cu FAQ. Singura acțiune din hero e căutarea de carrier. | `DispatchCta` după FAQ. Sub căutare: „Need a dispatcher? Start in 2 minutes” / «Нужен диспетчер? Заявка за 2 минуты». | S |
| MK-10 | P1 | `home-copy.ts:84,143` | EN „Start dispatch” duce la `/dispatch`; RU duce direct la wizard. | Ambele la `/dispatch/start`. | S |
| MK-11 | P1 | `HomeHero.tsx:62-70` | „Last checked 2 min ago · Carpathian Freight · 86” pare dată live. | Etichetează-l „Example” / «Пример», scoate timestamp-ul. | S |
| MK-12 | P1 | `AboutHero.tsx:20`, `AboutContact.tsx:40`, `about.ts:6-8,20,35` | 2 casete gri goale. Telegram are `href="#"`. „Office” repetă numărul de dispatch. | Scoate-le până când datele sunt reale. | S |
| MK-13 | P1 | `DispatchCta.tsx:15-26` | Overflow la 320 px (V-2). | Vezi V-2. | S |
| MK-14 | P1 | `home-copy.ts:216,234,240,246` | Home RU trimite la uneltele EN deși există `/ru/tools/*`. | href-uri RU. Marchează „(на английском)” la hire-drivers. | S |
| MK-15 | P2 | `MobileCtaBar.tsx:11` | Nu există bară sticky pe `/dispatch/[service]`, `/pricing`, `/ru/pricing`, `/hire-drivers`. | Extinde regex-ul de rute. | S |
| MK-16 | P2 | `DispatchHero.tsx:32`, `DispatchPage.tsx:17-22` | CTA-ul principal e „See packages” (carduri fără preț). Comparația, cel mai puternic argument, e a cincea. | Principal „Start dispatch”; mută `DispatchGross` deasupra pachetelor. | S |
| MK-17 | P2 | copy RU în `dispatch-copy.ts`, `pricing-copy.ts`, `home-copy.ts` | Termenii RU sunt inconsecvenți. | Glosar sub tabel. | M |
| MK-18 | P2 | `HireDriversPlans.tsx:25,46`, `HireDriversForm.tsx` | Ambele planuri duc la același formular, care nu are câmp de plan. „Pay” e obligatoriu. Succesul nu are pas următor. | `Segmented` pentru plan, preselectat după CTA-ul apăsat; Pay opțional; Call la succes. | M |
| MK-19 | P2 | `HomeFacts.tsx:6` | 3 fapte într-o grilă cu 4 coloane. | `sm:grid-cols-3`. | S |
| MK-20 | P2 | `DispatchPricing.tsx:5` | `row-span-7` rămas de dinainte să fie scos rândul de preț; lasă un gol fantomă. | `row-span-6`. | S |
| MK-21 | P2 | `dispatch-start.ts:71,73,77,147`, `ServiceHero.tsx:16` | Răspunsurile preselectate distorsionează datele lead-urilor. `/dispatch/reefer` deschide wizardul pe Dry van. Box truck-urile sunt promise în FAQ, dar lipsesc din wizard. Erorile de server apar în engleză pe RU. | Fără lane implicit, prefill `?trailer=`, opțiune „Box truck”, erori RU. | M |
| MK-22 | P2 | `SummaryAside.tsx:20-27` | Cardul „How you pay” nu are cifră. | „What happens next: we call, you get your flat price, first load. No payment now.” / «Что дальше: звонок, ваша цена, первый груз. Сейчас платить не нужно.» | S |
| MK-23 | P2 | `pricing-copy.ts:58,71,76`, `hire-drivers.ts:10`, `AboutContactForm.tsx:104,143` | Afirmații neconfirmate („no setup fee”, „2–5 days”, „call back within 15 minutes”). Placeholder-ul de telefon e `(XXX)...`. | Listă de aprobare de la proprietar; placeholder `(555) 555-5555`. | S |
| MK-24 | P3 | `GrossComparison.tsx:15` | Anteturi `whitespace-nowrap` în celule înguste. | Scoate nowrap. | S |
| MK-25 | P3 | `DispatchCta.tsx:18`, `HomeDispatch.tsx:40`, `DispatchPricing.tsx:63` | CTA-uri cu majuscule făcute de mână (parte din DS-2). | `buttonClass`. | M |

Glosar RU (MK-17):

| Subiect | Acum | De folosit |
|---|---|---|
| Truck | «трак» / «грузовик» | «трак» |
| Authority | «авторизация» / «авторити» / «лицензия» | «MC (authority)» |
| Gross, rate | «выручка» / gross / рейт | «гросс», «ставка» |
| Buton de apel | «Звонок {phone}» | «Позвонить {phone}» |
| Sună sau înscrie-te | «Звоните или регистрируйтесь» | «Позвоните или оставьте заявку» |
| Preaviz de plecare | «на выход» | «предупредить об уходе» |
| Negociere | «Давим на каждого брокера» | «Торгуемся с каждым брокером» |
| Întrebarea despre trailer | «Какое оборудование вы диспетчерите?» | «С какими трейлерами вы работаете?» |
| Insignă populară | «ПОПУЛЯРНЫЙ» | «ЧАЩЕ ВЫБИРАЮТ» |
| Săptămână de săptămână | «Неделя за неделей» | «Понедельно» |

## Unelte și conținut (PR)

| ID | Sev | Fișier:linie | Problemă | Remediere | Efort |
|---|---|---|---|---|---|
| PR-1 | P1 | `carriers/server/fmcsa.ts:143-174`, `LookupSearchBox.tsx:9,37-42` | 5–8 cifre sunt tratate mereu ca DOT, deci un număr MC singur găsește carrier-ul greșit. Chip-ul MC schimbă doar placeholder-ul. Verificat în cod. | Trimite `mode`. Pentru cifre simple, interoghează și DOT, și docket și etichetează fiecare rezultat. | M |
| PR-2 | P1 | `fmcsa.ts:52,165`, `lookup.ts:16-18` | Timeout-ul FMCSA dă `null`, care afișează carrieri de exemplu. | Stare de eroare distinctă cu reîncercare. Nu arăta niciodată exemple pentru o căutare reală. | S |
| PR-3 | P1 | `CarrierResultRow.tsx:63-69`, `LookupResults.tsx:101-113` | Rândurile live nu au detaliere a scorului și nici acțiune următoare. | Profil live care refolosește `CarrierProfile`, sau rând expandabil plus „Watch this carrier”. | M-L |
| PR-4 | P1 | `GuidesList.tsx:16-17,50-63`, `GuideArticle.tsx:50-56` | 10 din 11 ghiduri sunt schelete de ciornă, iar ele sunt listate și linkate. | Filtrează după `hasGuideBody`, sau arată rânduri „Coming soon” fără linkuri. | S |
| PR-5 | P1 | `jobs/ui/CityJobsList.tsx:23,36` | Fiecare card de oraș duce la `/jobs`. „Job alert” din starea goală nu există. | Un singur CTA „Get matched in {city}”; scoate textul despre alertă. | M |
| PR-6 | P1 | `ProfitCalculator.tsx:70-102` | Pe telefoane rezultatul stă sub 13 câmpuri. Designul are o bară fixă „PROFIT / MI”. | Bară fixă `lg:hidden` cu link la `#result`. | S |
| PR-7 | P1 | `JobsResults.tsx:12-13,72,79`, `ApplyForm.tsx`, `russian-speaking-copy.ts:57` | Lista de joburi RU duce la pagina de detaliu EN și la formularul de aplicare EN. | `lang` pe `JobDetail` și `ApplyForm`, `/ru/jobs/[slug]`, chip-uri RU. | M |
| PR-8 | P1 | `ApplyForm.tsx:113,124-127` | Aceeași contradicție de consimțământ SMS ca la MK-7. | Textul mărunt acoperă doar apelurile. **Review juridic.** | S |
| PR-9 | P1 | `shared/ui/Turnstile.tsx:44,67` și formularele lui | Submit rămâne dezactivat până când Turnstile returnează un token; o eroare tăcută lasă un buton mort. | Păstrează butonul activ; arată „checking” sau o eroare cu reîncercare. | M |
| PR-10 | P1 | `NewMcChecklist.tsx:28-41` | Carduri statice. Designul e o listă de bifat cu progresul păstrat în localStorage. | Construiește-o cum e în design. | M |
| PR-11 | P2 | `ProfileHeader.tsx:17,73`, `CarrierProfile.tsx:22-30` | Notificarea de exemplu stă prea jos. „Updated today” e neadevărat. „Back to results” duce la landing. | Chip SAMPLE în header; scoate „Updated today”; repară linkul. | S |
| PR-12 | P2 | `ToolsHub.tsx:63-72`, `LookupLanding.tsx:31` | Cardul demo nu e marcat ca exemplu. „Recent:” arată interogări scrise în cod. | Marchează-l „Example”; redenumește „Recent:” în „Try:”. | S |
| PR-13 | P2 | `model/lookup.ts:12-17`, `fmcsa.ts:83-126`, `model/profile.ts:35,66` | Textul despre scor descrie factori pe care scorul live nu îi folosește, iar penalizările diferă (live față de exemple). | O singură funcție comună de scor, cu text care i se potrivește. | M |
| PR-14 | P2 | `ProfitCalculator.tsx:59`, `model/profit.ts:45-62` | Un câmp mpg gol dă un „GOOD LOAD” fals. | Arată „—” și un mesaj la câmp. | S |
| PR-15 | P2 | `ProfitCalculator.tsx:66` | Costurile se resetează la valorile din exemplu la fiecare vizită. | Păstrează-le în localStorage. | S |
| PR-16 | P2 | `ProfitResults.tsx:38-41,78` | Segmentele gri pe un track închis sunt aproape invizibile. | Tokeni distincți, sau scoate bara. | S |
| PR-17 | P2 | `ComplianceAlertsForm.tsx:115-150`, `ProfileSidebar.tsx:32` | Eticheta spune „DOT or MC”, dar tastatura numerică nu poate scrie prefixul MC. „Set alert” nu precompletează DOT. | Comutator DOT/MC; citește `?dot=`. | S |
| PR-18 | P2 | `JobsResults.tsx:31`, `JobsSearchForm.tsx:12` | „Texas” nu găsește nimic (datele conțin „TX”). O căutare pierde filtrele active. | Mapează numele statelor la coduri; poartă filtrele ca inputuri ascunse. | S |
| PR-19 | P2 | `JobsResults.tsx:63-65`, `CityJobsList.tsx:19` | Joburile de exemplu sunt marcate doar de o linie gri. | `Notice` deasupra listei + o insignă SAMPLE pe fiecare card. | S |
| PR-20 | P2 | `jobs/model/jobs.ts:49,84-87`, `data/jobs.ts:7,10` | „WEEKLY” etichetează valorile greșite. Unele joburi arată scorul altui carrier. | Etichetă „PAY DETAILS”; repară `carrierSlug`. | S |
| PR-21 | P2 | `ApplyForm.tsx:41-59`, `JobDetail.tsx:43` | Succesul nu are pas următor. Nu există bară fixă de aplicare pe mobil (designul are una). | Adaugă-le pe amândouă. | S |
| PR-22 | P2 | `GuideArticle.tsx:13,44`, `GuideBody.tsx:5` | Casete de imagine goale (V-6). Liniile au circa 100 de caractere. | Scoate casetele; `max-w-2xl`, corp de 17 px. | S |
| PR-23 | P2 | `LookupSearchBox.tsx:37-42` | O căutare goală arată 8 carrieri de exemplu. | `required` pe input. | S |
| PR-24 | P3 | `StateLookupCta.tsx:26-33` | Pagina de stat trimite în altă parte în loc să caute. | Încorporează formularul de căutare. | S |
| PR-25 | P3 | `claim/model/claim.ts:90-92` | Opțiunile sunt bifate dinainte. | Debifează-le implicit. | S |
| PR-26 | P3 | `FeaturedGuideBody.tsx:28-32`, `model/guides.ts:11-15` | „Read next” e la fel pe fiecare ghid. | Alege după categorie. | S |
| PR-27 | P3 | `CityJobsView.tsx:94,118-141`, `JobsResults.tsx:42,91` | Carduri FAQ strivite. Starea goală nu are reset. | Corecție de grilă; link „Clear filters”. | S |
| PR-28 | P3 | `LegalDocLayout.tsx:70`, `compliance-alerts-copy.ts:83-85` | Emailul nu e link `mailto:`. RU trimite la paginile legale EN fără să spună. | `mailto:`; adaugă „(англ.)”. | S |

## Plan: PR-uri în această ordine

| # | PR | Puncte | Mărime |
|---|---|---|---|
| 1 | `fix(ui): mobile and a11y blockers` | V-1, V-2/MK-13, DS-1, DS-5, DS-6, DS-7, DS-17, DS-18, DS-12, DS-3, DS-4, MK-20, MK-19 | 1 PR, circa o jumătate de zi |
| 2 | `fix(funnel): price-on-call messaging and dead ends` | MK-1, MK-2, MK-3, MK-4, MK-5, MK-22, MK-9, MK-10, MK-11, MK-12, MK-15, MK-16, PR-12, PR-11 | 1 PR, circa o zi |
| 3 | `fix(tools): lookup, guides, calculator correctness` | PR-1, PR-2, PR-4, PR-5, PR-6, PR-14, PR-23, PR-9, PR-17, PR-18, PR-19, PR-20, PR-22 | 1–2 PR-uri |
| 4 | `fix(ru): Russian funnel parity` | PR-7, MK-14, MK-17, MK-8, PR-28, V-4 | 1 PR, cere review de la un vorbitor nativ de rusă |
| 5 | `refactor(ui): one design system` | DS-2/MK-25 (după decizia despre litere), DS-9, DS-10, DS-13, DS-15, DS-8, DS-11, DS-16, DS-19, DS-20, apoi DS-14 | 2 PR-uri |
| 6 | Funcționalități din design | PR-10 checklist, PR-3 profil live, PR-21, MK-6, MK-18, MK-21, PR-15, PR-13, PR-24 | PR-uri separate |

## Decizii pentru proprietar

1. **Forma literelor la butoane.** Designul cere majuscule; auditul Hallmark (#32) le-a scos doar din `Button`. **Decis de proprietar (2026-12-10): majuscule, ca în design** (`uppercase`, `tracking-[.04em]`, radius 10). Se aplică în `buttonClass` și în toate CTA-urile scrise de mână (DS-2, MK-25).
2. **Mesajul „Price on call”** până există prețuri reale: da sau nu. Alternativa e să publici un preț.
3. **Texte de consimțământ** (MK-7, PR-8). Juridicul trebuie să aprobe noua formulare.
4. **Date de exemplu.** Marchează-le clar ca exemplu (joburi, carrieri, hero-ul din home) sau ascunde-le până la lansare.
5. **Ghiduri în ciornă** (PR-4). Ascunde cele 10 schelete sau arată-le ca „Coming soon”.
6. **Afirmații de confirmat** (MK-23): „no setup fee”, „2–5 days”, „call back within 15 minutes”.

## Neverificat

- Fără site de producție: `truckerhq.us` nu a răspuns.
- Verificările din browser au acoperit doar overflow-ul și punctele din #32. Nu s-au verificat:
  - randarea inelului de focus;
  - stările hover și active;
  - contrastul peste fotografii;
  - Turnstile și FMCSA cu chei reale;
  - telefoane reale (iOS Safari).
- Textele RU nu sunt revizuite de un vorbitor nativ.
- Fișierele de design au fost comparate ca text, nu randate alăturat.
