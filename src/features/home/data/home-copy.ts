import type { Locale } from "@/shared/i18n/locale";
import { PHONE_DISPLAY } from "@/shared/config/contact";

export type HomeCopy = {
  eyebrow: string;
  h1: string;
  heroBody: string;
  searchAriaLabel: string;
  searchPlaceholder: string;
  searchButton: string;
  heroImageAlt: string;
  lastCheckedLabel: string;
  heroDispatchPrompt: string;
  heroDispatchLink: string;
  heroDispatchHref: string;
  carrierStatusLine: string;
  facts: { k: string; v: string }[];
  dispatchHeading: string;
  dispatchCardTitle: string;
  dispatchCardBody: string;
  dispatchItems: string[];
  dispatchCardCtaHref: string;
  dispatchCardCtaLabel: string;
  smallServices: { title: string; href: string; cta: string; line: string }[];
  toolsFreeBadge: string;
  toolsEyebrowLabel: string;
  toolsHeading: string;
  allToolsLabel: string;
  tools: { name: string; href: string; desc: string; hasScore: boolean }[];
  toolOpenLabel: string;
  stepsHeading: string;
  steps: { n: string; title: string; desc: string }[];
  pricingEyebrow: string;
  pricingHeadingLine1: string;
  pricingHeadingLine2: string;
  pricingUnit: string;
  pricingBody: string;
  pricingCtaHref: string;
  pricingCtaLabel: string;
  callLabel: string;
  exampleEyebrow: string;
  exampleHighLabel: string;
  exampleLowLabel: string;
  exampleOursLabel: string;
  exampleFooter: string;
  latestJobsHeading: string;
  seeAllJobsHref: string;
  seeAllJobsLabel: string;
  teamHeading: string;
  teamBody: string;
  team: { name: string; role: string; note: string }[];
  quotesHeading: string;
  quotes: { text: string; name: string; role: string; lang: string }[];
  quoteOpen: string;
  quoteClose: string;
  faqHeading: string;
  faq: { q: string; a: string }[];
};

export const HOME_COPY: Record<Locale, HomeCopy> = {
  EN: {
    eyebrow: "Dispatch · CDL jobs · Free carrier tools",
    h1: "Truck dispatch that picks up at 3 a.m.",
    heroBody:
      "Dispatch for 3% of each load, not the usual 6–8%. English and Russian-speaking dispatchers on every US time zone. CDL jobs and free carrier checks on the same site.",
    searchAriaLabel: "Search carriers",
    searchPlaceholder: "Check a broker or carrier: DOT, MC or name",
    searchButton: "Check",
    heroImageAlt: "One of Trucker HQ's trucks on the road",
    lastCheckedLabel: "Example",
    heroDispatchPrompt: "Need a dispatcher?",
    heroDispatchLink: "Start in 2 minutes",
    heroDispatchHref: "/dispatch/start",
    carrierStatusLine: "DOT 3412897 · Authorized · Insured",
    facts: [
      { k: "Dispatch line, 24/7", v: PHONE_DISPLAY },
      { k: "We speak", v: "English · Русский" },
      { k: "Office hours", v: "Mon–Sun, all US time zones" },
    ],
    dispatchHeading: "Dispatch, jobs and hiring",
    dispatchCardTitle: "Dispatch",
    dispatchCardBody: "3% of each load. Most dispatchers take 6–8%, so you keep more of every load.",
    dispatchItems: [
      "Loads booked day and night",
      "Rate negotiation on every load",
      "Broker checked before you say yes",
      "Rate cons, invoices, factoring",
      "Fuel card discounts",
      "Your website and Google profile",
    ],
    dispatchCardCtaHref: "/dispatch/start",
    dispatchCardCtaLabel: "Start dispatch",
    smallServices: [
      {
        title: "Driver jobs",
        href: "/jobs",
        cta: "Browse jobs",
        line: "Pay and home time are posted on every job. Apply in English or Russian and a person calls you back.",
      },
      {
        title: "Hire drivers",
        href: "/hire-drivers",
        cta: "Hire drivers",
        line: "Post a job. We check CDL, MVR and experience before a driver reaches you.",
      },
    ],
    toolsFreeBadge: "FREE",
    toolsEyebrowLabel: "TRUCKER HQ TOOLS",
    toolsHeading: "Free tools. No sign-up.",
    allToolsLabel: "All tools →",
    tools: [
      {
        name: "Carrier Lookup",
        href: "/tools/carrier-lookup",
        desc: "Search by DOT or MC. Authority, insurance, safety and a Health Score.",
        hasScore: true,
      },
      {
        name: "Profit per Mile",
        href: "/tools/profit-per-mile",
        desc: "Fuel, insurance, truck payment. See what a load really pays.",
        hasScore: false,
      },
      {
        name: "Compliance Alerts",
        href: "/tools/compliance-alerts",
        desc: "Coming soon: a text when your insurance, UCR or authority status changes.",
        hasScore: false,
      },
      {
        name: "New MC Checklist",
        href: "/tools/new-mc-checklist",
        desc: "Every step for your first 6 months, from BOC-3 to first load.",
        hasScore: false,
      },
    ],
    toolOpenLabel: "Open →",
    stepsHeading: "How dispatch works",
    steps: [
      { n: "1", title: "Call or sign up", desc: "Tell us your truck, your lanes and when you want to be home. Ten minutes on the phone." },
      { n: "2", title: "We book the loads", desc: "We search the boards, check every broker and push for the best rate. You say yes or no." },
      { n: "3", title: "You drive", desc: "Rate cons, invoices, factoring paperwork. We handle it so you can focus on the road." },
    ],
    pricingEyebrow: "DISPATCH PRICING",
    pricingHeadingLine1: "3% of the load.",
    pricingHeadingLine2: "Not 6–8%.",
    pricingUnit: "/ week per truck",
    pricingBody:
      "Includes a dispatcher on your time zone, rate negotiation on every load, broker checks, fuel card discounts, invoicing, and your own website and Google profile.",
    pricingCtaHref: "/dispatch/start",
    pricingCtaLabel: "Start dispatch",
    callLabel: "Call us 24/7",
    exampleEyebrow: "ON $8,000 GROSS A WEEK",
    exampleHighLabel: "8% dispatcher",
    exampleLowLabel: "6% dispatcher",
    exampleOursLabel: "Trucker HQ, 3%",
    exampleFooter: "Same dispatch work for half the usual cut or less. The difference stays in your pocket, every week.",
    latestJobsHeading: "Latest CDL jobs",
    seeAllJobsHref: "/jobs",
    seeAllJobsLabel: "See all jobs →",
    teamHeading: "The people who answer the phone",
    teamBody: "You get one dispatcher who learns your truck, your lanes and when you need to be home.",
    team: [],
    quotesHeading: "From the drivers",
    quotes: [],
    quoteOpen: "“",
    quoteClose: "”",
    faqHeading: "Questions",
    faq: [
      {
        q: "How much do you charge?",
        a: "3% of each load's gross. Most dispatchers charge 6–8% for the same work. On $8,000 a week that is $240 with us instead of $480–640.",
      },
      { q: "Do I need to sign a long contract?", a: "No. Dispatch is week to week. Stop any time with one week notice." },
      {
        q: "I just got my MC. Can you work with me?",
        a: "Yes. We help new authorities from day one: broker setup packets, the New MC Checklist, and lanes that accept new carriers.",
      },
      { q: "Can I talk to someone in Russian?", a: "Yes. Our dispatchers speak English and Russian, 24/7 on every US time zone." },
      {
        q: "Where does the Carrier Lookup data come from?",
        a: "Public FMCSA records: authority, insurance, inspections and crash history. The Health Score sums it up from 0 to 100.",
      },
    ],
  },
  RU: {
    eyebrow: "Диспетчинг · Работа CDL · Бесплатные инструменты",
    h1: "Диспетчер для траков, который ответит в 3 часа ночи",
    heroBody:
      "Диспетчинг за 3% с груза, а не обычные 6–8%. Диспетчеры говорят по-английски и по-русски, во всех часовых поясах США. Работа для водителей CDL и бесплатная проверка перевозчиков на одном сайте.",
    searchAriaLabel: "Поиск перевозчиков",
    searchPlaceholder: "Проверить брокера или перевозчика: DOT, MC или название",
    searchButton: "Проверить",
    heroImageAlt: "Один из траков Trucker HQ на дороге",
    lastCheckedLabel: "Пример",
    heroDispatchPrompt: "Нужен диспетчер?",
    heroDispatchLink: "Заявка за 2 минуты",
    heroDispatchHref: "/ru/dispatch/start",
    carrierStatusLine: "DOT 3412897 · Лицензия активна · Застрахован",
    facts: [
      { k: "Диспетчерская, 24/7", v: PHONE_DISPLAY },
      { k: "Говорим на", v: "English · Русский" },
      { k: "Часы работы", v: "Пн–Вс, все пояса США" },
    ],
    dispatchHeading: "Диспетчинг, работа и найм",
    dispatchCardTitle: "Диспетчинг",
    dispatchCardBody: "3% с каждого груза. Большинство диспетчеров берут 6–8%, так что вам остаётся больше.",
    dispatchItems: [
      "Грузы днём и ночью",
      "Торг за каждый груз",
      "Брокер проверен до вашего «да»",
      "Rate con, инвойсы, факторинг",
      "Скидки по топливной карте",
      "Ваш сайт и профиль в Google",
    ],
    dispatchCardCtaHref: "/ru/dispatch/start",
    dispatchCardCtaLabel: "Начать работу",
    smallServices: [
      {
        title: "Работа водителям",
        href: "/ru/jobs",
        cta: "Смотреть вакансии",
        line: "В каждой вакансии указаны оплата и время дома. Откликайтесь по-русски или по-английски, вам перезвонит человек.",
      },
      {
        title: "Найм водителей",
        href: "/hire-drivers",
        cta: "Найти водителя",
        line: "Разместите вакансию. Мы проверим CDL, MVR и опыт, прежде чем водитель придёт к вам.",
      },
    ],
    toolsFreeBadge: "БЕСПЛАТНО",
    toolsEyebrowLabel: "ИНСТРУМЕНТЫ TRUCKER HQ",
    toolsHeading: "Бесплатные инструменты. Без регистрации.",
    allToolsLabel: "Все инструменты →",
    tools: [
      {
        name: "Carrier Lookup",
        href: "/tools/carrier-lookup",
        desc: "Поиск по DOT или MC. Лицензия, страховка, безопасность и Health Score.",
        hasScore: true,
      },
      {
        name: "Прибыль за милю",
        href: "/tools/profit-per-mile",
        desc: "Топливо, страховка, платёж за трак. Сколько на самом деле платит груз.",
        hasScore: false,
      },
      {
        name: "Compliance Alerts",
        href: "/tools/compliance-alerts",
        desc: "Скоро: SMS, если меняется статус страховки, UCR или лицензии.",
        hasScore: false,
      },
      {
        name: "Чек-лист нового MC",
        href: "/tools/new-mc-checklist",
        desc: "Все шаги первых 6 месяцев, от BOC-3 до первого груза.",
        hasScore: false,
      },
    ],
    toolOpenLabel: "Открыть →",
    stepsHeading: "Как работает диспетчинг",
    steps: [
      { n: "1", title: "Позвоните или оставьте заявку", desc: "Расскажите про трак, направления и когда хотите быть дома. Десять минут по телефону." },
      { n: "2", title: "Мы находим грузы", desc: "Ищем на бордах, проверяем каждого брокера и торгуемся за лучшую цену. Решаете вы." },
      { n: "3", title: "Вы едете", desc: "Rate con, инвойсы, бумаги для факторинга берём на себя. Вам остаётся дорога." },
    ],
    pricingEyebrow: "ЦЕНА ДИСПЕТЧИНГА",
    pricingHeadingLine1: "3% с груза.",
    pricingHeadingLine2: "Не 6–8%.",
    pricingUnit: "/ неделя за трак",
    pricingBody:
      "Включено: диспетчер в вашем часовом поясе, торг за каждый груз, проверка брокеров, скидки по топливной карте, выставление счетов, ваш сайт и профиль в Google.",
    pricingCtaHref: "/ru/dispatch/start",
    pricingCtaLabel: "Начать работу",
    callLabel: "Звоните 24/7",
    exampleEyebrow: "ПРИ $8 000 GROSS В НЕДЕЛЮ",
    exampleHighLabel: "Диспетчер за 8%",
    exampleLowLabel: "Диспетчер за 6%",
    exampleOursLabel: "Trucker HQ, 3%",
    exampleFooter: "Та же работа диспетчера — вдвое дешевле обычного или ещё дешевле. Разница остаётся у вас, каждую неделю.",
    latestJobsHeading: "Свежие вакансии CDL",
    seeAllJobsHref: "/ru/jobs",
    seeAllJobsLabel: "Все вакансии →",
    teamHeading: "Люди, которые берут трубку",
    teamBody: "У вас один диспетчер, который знает ваш трак, ваши направления и когда вам нужно быть дома.",
    team: [],
    quotesHeading: "Отзывы водителей",
    quotes: [],
    quoteOpen: "«",
    quoteClose: "»",
    faqHeading: "Вопросы",
    faq: [
      {
        q: "Сколько вы берёте?",
        a: "3% от gross каждого груза. Большинство диспетчеров берут за ту же работу 6–8%. При $8 000 в неделю это $240 у нас вместо $480–640.",
      },
      { q: "Нужно подписывать долгий контракт?", a: "Нет. Работаем понедельно. Можно остановиться в любой момент, предупредив за неделю." },
      {
        q: "Я только получил MC. Будете со мной работать?",
        a: "Да. Помогаем новым компаниям с первого дня: пакеты для брокеров, чек-лист для нового MC и направления, где берут новых перевозчиков.",
      },
      { q: "Можно говорить по-русски?", a: "Да. Наши диспетчеры говорят по-английски и по-русски, 24/7 во всех часовых поясах США." },
      {
        q: "Откуда данные в Carrier Lookup?",
        a: "Из открытых записей FMCSA: лицензия, страховка, инспекции и аварии. Health Score сводит всё в оценку от 0 до 100.",
      },
    ],
  },
};
