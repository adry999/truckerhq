import type { Locale } from "@/shared/i18n/locale";

export type PricingCopy = {
  metaTitle: string;
  metaDescription: string;
  path: string;
  breadcrumbHome: string;
  breadcrumbName: string;
  badge: string;
  h1: string;
  intro: string;
  facts: { value: string; label: string }[];
  hireHeading: string;
  hireIntro: string;
  /** Only used when the hire-drivers plans component has no copy for this locale. */
  hireFallback: {
    jobPost: { name: string; unit: string; items: string[] };
    full: { name: string; unit: string; items: string[] };
    link: string;
  } | null;
  hireHref: string;
  faqHeading: string;
  faq: { q: string; a: string }[];
};

export const PRICING_COPY: Record<Locale, PricingCopy> = {
  EN: {
    metaTitle: "Truck Dispatch Pricing: 3% per Load, Not 6–8%",
    metaDescription:
      "Truck dispatch pricing for owner-operators and small fleets. 3% of each load, while most dispatchers charge 6–8%. Week to week, one week notice to stop.",
    path: "/pricing",
    breadcrumbHome: "Home",
    breadcrumbName: "Pricing",
    badge: "PRICING",
    h1: "3% of each load. Not 6–8%.",
    intro:
      "You pay 3% of the gross on each load we book for you. Most dispatchers charge 6–8% for the same work, so you keep more of every load. There is no long contract. Give us one week notice and you can stop.",
    facts: [
      { value: "3%", label: "of each load" },
      { value: "6–8%", label: "what most dispatchers charge" },
      { value: "1 WEEK", label: "notice to stop" },
    ],
    hireHeading: "Driver hiring plans",
    hireIntro: "For carriers that need drivers. Pay for a job post, or let us screen drivers for you.",
    hireFallback: null,
    hireHref: "/hire-drivers#post",
    faqHeading: "Pricing questions",
    faq: [
      {
        // REVIEW: client to confirm the billing cycle (weekly invoice for the loads booked that week).
        q: "When am I billed?",
        a: "Once a week. You get one invoice for 3% of the loads we booked for you that week.",
      },
      {
        // REVIEW: client to confirm what the 3% is taken from (line haul only, or with accessorials).
        q: "3% of what?",
        a: "Of the gross on the rate confirmation for each load we book for you.",
      },
      {
        // REVIEW: client to confirm there is no setup fee before this goes live.
        q: "Is there a setup fee?",
        a: "No. The 3% is the only dispatch charge. Onboarding is included.",
      },
      {
        q: "How do I stop?",
        a: "Give us one week notice. Dispatch runs week to week, so there is no contract to break and no exit fee.",
      },
      {
        q: "Is factoring included in the price?",
        a: "No. Factoring is a separate service from a separate company. We work with the factoring company you already use. We send them your rate cons, BOLs and invoices.",
      },
      {
        // REVIEW: client to confirm accepted payment methods (ACH, card, other).
        q: "How do I pay?",
        a: "You pay the weekly invoice. We agree the payment method with you when you sign up.",
      },
      {
        // REVIEW: client to confirm the Starter MC 6-month graduation terms.
        q: "What happens after six months on Starter MC?",
        a: "Starter MC is for new authorities. After six months you move to the Owner-Operator package, if you are running one to three trucks. We tell you before the change.",
      },
      {
        q: "Is Web & Brand a weekly charge?",
        a: "No. Web & Brand is a one-time payment. It covers your website and Google Business profile. It is separate from the 3% for dispatch.",
      },
    ],
  },
  RU: {
    metaTitle: "Цены на диспетчинг: 3% с груза, а не 6–8%",
    metaDescription:
      "Цены на диспетчинг для owner-operator и небольших автопарков. 3% с каждого груза, тогда как большинство диспетчеров берут 6–8%. Неделя за неделей, уведомление за 1 неделю.",
    path: "/ru/pricing",
    breadcrumbHome: "Главная",
    breadcrumbName: "Цены",
    badge: "ЦЕНЫ",
    h1: "3% с каждого груза. Не 6–8%.",
    intro:
      "Вы платите 3% от gross каждого груза, который мы для вас бронируем. Большинство диспетчеров берут за ту же работу 6–8%, так что с каждого груза вам остаётся больше. Долгого контракта нет. Предупредите нас за одну неделю, и вы свободны.",
    facts: [
      { value: "3%", label: "с каждого груза" },
      { value: "6–8%", label: "берут большинство диспетчеров" },
      { value: "1 НЕДЕЛЯ", label: "уведомление, чтобы уйти" },
    ],
    hireHeading: "Найм водителей",
    hireIntro: "Для перевозчиков, которым нужны водители. Оплатите объявление или поручите нам проверку водителей.",
    hireFallback: {
      jobPost: {
        name: "Объявление",
        unit: "/ 30 дней",
        items: [
          "Ваша вакансия на Trucker HQ Jobs на 30 дней",
          "Показывается на английском и русском",
          "Ваш Health Score рядом с вакансией",
          "Отклики приходят на ваш телефон",
        ],
      },
      full: {
        name: "Полный подбор",
        unit: "за нанятого водителя",
        items: [
          "Всё из пакета «Объявление»",
          "Мы звоним и проверяем каждого кандидата",
          "Проверки CDL, MVR, PSP и Clearinghouse",
          "Бесплатная замена в течение 30 дней",
          "Платите, только когда водитель вышел на работу",
        ],
      },
      link: "Страница найма водителей (на английском)",
    },
    hireHref: "/hire-drivers",
    faqHeading: "Вопросы о ценах",
    faq: [
      {
        // REVIEW: client to confirm the billing cycle (weekly invoice for the loads booked that week).
        q: "Когда я плачу?",
        a: "Раз в неделю. Вы получаете один инвойс на 3% от грузов, которые мы забронировали для вас за эту неделю.",
      },
      {
        // REVIEW: client to confirm what the 3% is taken from (line haul only, or with accessorials).
        q: "3% от чего?",
        a: "От gross в rate confirmation каждого груза, который мы для вас бронируем.",
      },
      {
        // REVIEW: client to confirm there is no setup fee before this goes live.
        q: "Есть ли плата за подключение?",
        a: "Нет. 3% — единственный платёж за диспетчинг. Подключение входит в цену.",
      },
      {
        q: "Как отказаться от услуги?",
        a: "Предупредите нас за одну неделю. Диспетчинг идёт неделя за неделей, поэтому контракта, который нужно расторгать, нет, и штрафа за выход тоже нет.",
      },
      {
        q: "Входит ли factoring в цену?",
        a: "Нет. Factoring — отдельная услуга от отдельной компании. Мы работаем с factoring-компанией, которой вы уже пользуетесь, и отправляем ей rate con, BOL и инвойсы.",
      },
      {
        // REVIEW: client to confirm accepted payment methods (ACH, card, other).
        q: "Как платить?",
        a: "Вы оплачиваете недельный инвойс. Способ оплаты согласуем при подключении.",
      },
      {
        // REVIEW: client to confirm the Starter MC 6-month graduation terms.
        q: "Что будет через шесть месяцев на Starter MC?",
        a: "Starter MC — для новых authority. Через шесть месяцев вы переходите на пакет Owner-Operator, если у вас от одного до трёх грузовиков. Мы предупредим вас до перехода.",
      },
      {
        q: "Web & Brand — это недельный платёж?",
        a: "Нет. Web & Brand — разовый платёж. Он покрывает ваш сайт и профиль Google Business. Это отдельно от 3% за диспетчинг.",
      },
    ],
  },
};
