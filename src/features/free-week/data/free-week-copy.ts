import { DISPATCH_PERCENT } from "@/shared/config/pricing";
import type { Locale } from "@/shared/i18n/locale";
import type { ContactMethod } from "@/features/free-week/model/contact-methods";

// Offer wording is pending the owner's approval on the PR. RU strings need native review.

type Disclosure = { before: string; sms: string; between: string; privacy: string; after: string };

export type FreeWeekBannerCopy = {
  region: string;
  line: string;
  claim: string;
  close: string;
  formTitle: string;
  terms: string;
  mcLabel: string;
  mcPlaceholder: string;
  phoneLabel: string;
  phonePlaceholder: string;
  emailLabel: string;
  emailHint: string;
  requiredSuffix: string;
  submit: string;
  submitting: string;
  disclosure: Disclosure;
  sentTitle: string;
  sentBody: string;
  genericError: string;
  errors: { mcNumber: string; phone: string; email: string };
};

export const FREE_WEEK_BANNER_COPY: Record<Locale, FreeWeekBannerCopy> = {
  EN: {
    region: "First week free",
    line: "First week free: 0% dispatch fee for 7 days. No card, no contract.",
    claim: "Claim my free week",
    close: "Close the free week offer",
    formTitle: "Your first week is on us",
    terms: `0% dispatch fee for 7 days, then ${DISPATCH_PERCENT} of each load. New Trucker HQ clients only, once per MC number.`,
    mcLabel: "MC number",
    mcPlaceholder: "MC-123456",
    phoneLabel: "Phone",
    phonePlaceholder: "(555) 555-5555",
    emailLabel: "Email",
    emailHint: "Optional. We email you the offer details.",
    requiredSuffix: " (required)",
    submit: "Claim my free week",
    submitting: "Sending...",
    disclosure: {
      before:
        "By submitting, you agree that Trucker HQ may call and text you about this request only. Msg & data rates may apply. Reply STOP to opt out. See ",
      sms: "SMS terms",
      between: " and ",
      privacy: "Privacy",
      after: ".",
    },
    sentTitle: "Your free week is reserved",
    sentBody: "A dispatcher will call you shortly. If you left an email, the offer details are in your inbox.",
    genericError: "Something went wrong. Try again in a moment.",
    errors: {
      mcNumber: "Enter your MC number",
      phone: "Enter a valid US phone number",
      email: "Enter a valid email address",
    },
  },
  RU: {
    region: "Первая неделя бесплатно",
    line: "Первая неделя бесплатно: 0% за диспетчинг 7 дней. Без карты и контракта.",
    claim: "Получить неделю",
    close: "Закрыть предложение",
    formTitle: "Первая неделя за наш счёт",
    terms: `0% за диспетчинг 7 дней, потом ${DISPATCH_PERCENT} с каждого груза. Только для новых клиентов Trucker HQ, один раз на MC номер.`,
    mcLabel: "MC номер",
    mcPlaceholder: "MC-123456",
    phoneLabel: "Телефон",
    phonePlaceholder: "(555) 555-5555",
    emailLabel: "Email",
    emailHint: "Необязательно. Пришлём условия на почту.",
    requiredSuffix: " (обязательно)",
    submit: "Получить бесплатную неделю",
    submitting: "Отправляем...",
    disclosure: {
      before:
        "Отправляя заявку, вы соглашаетесь, что Trucker HQ может позвонить и написать вам SMS только по этой заявке. Может взиматься плата за сообщения и данные. Ответьте STOP, чтобы отписаться. См. ",
      sms: "условия SMS",
      between: " и ",
      privacy: "политику конфиденциальности",
      after: ".",
    },
    sentTitle: "Бесплатная неделя за вами",
    sentBody: "Диспетчер скоро позвонит. Если вы оставили email, условия уже на почте.",
    genericError: "Что-то пошло не так. Попробуйте ещё раз через минуту.",
    errors: {
      mcNumber: "Введите ваш MC номер",
      phone: "Введите номер телефона в США",
      email: "Введите правильный email",
    },
  },
};

export type FreeWeekDetailsCopy = {
  metaTitle: string;
  metaDescription: string;
  title: string;
  intro: string;
  termsHeading: string;
  terms: string[];
  formTitle: string;
  companyName: string;
  dotOrMc: string;
  dotOrMcPlaceholder: string;
  contactName: string;
  phone: string;
  phonePlaceholder: string;
  email: string;
  contactMethod: string;
  methods: Record<ContactMethod, string>;
  bestTime: string;
  bestTimePlaceholder: string;
  trucks: string;
  notes: string;
  notesPlaceholder: string;
  requiredSuffix: string;
  submit: string;
  submitting: string;
  disclosure: Disclosure;
  sentTitle: string;
  sentBody: string;
  genericError: string;
  errors: { companyName: string; contactName: string; phone: string; email: string };
};

export const FREE_WEEK_DETAILS_COPY: Record<Locale, FreeWeekDetailsCopy> = {
  EN: {
    metaTitle: "Your Free Dispatch Week",
    metaDescription: "Send your company details and tell us how to reach you to start your free dispatch week.",
    title: "Set up your free week",
    intro:
      "Tell us about your company and how you want us to reach you. A dispatcher gets in touch to book your first load at 0% fee.",
    termsHeading: "The offer",
    terms: [
      "0% dispatch fee for your first 7 days",
      `Then ${DISPATCH_PERCENT} of each load`,
      "No card, no contract",
      "New Trucker HQ clients only, once per MC number",
    ],
    formTitle: "Your company",
    companyName: "Company name",
    dotOrMc: "DOT or MC number",
    dotOrMcPlaceholder: "MC-123456",
    contactName: "Your name",
    phone: "Best phone",
    phonePlaceholder: "(555) 555-5555",
    email: "Email",
    contactMethod: "How should we contact you?",
    methods: { call: "Call", text: "Text", email: "Email", whatsapp: "WhatsApp", telegram: "Telegram" },
    bestTime: "Best time to reach you",
    bestTimePlaceholder: "Weekdays after 5 pm CT",
    trucks: "Number of trucks",
    notes: "Anything else?",
    notesPlaceholder: "Equipment, lanes, when you want to start",
    requiredSuffix: " (required)",
    submit: "Send my details",
    submitting: "Sending...",
    disclosure: FREE_WEEK_BANNER_COPY.EN.disclosure,
    sentTitle: "Thanks, we've got it",
    sentBody: "A dispatcher will contact you the way you asked to set up your free week.",
    genericError: "Something went wrong. Try again in a moment.",
    errors: {
      companyName: "Enter your company name",
      contactName: "Enter your name",
      phone: "Enter a valid US phone number",
      email: "Enter a valid email address",
    },
  },
  RU: {
    metaTitle: "Бесплатная неделя диспетчинга",
    metaDescription: "Отправьте данные компании и выберите, как с вами связаться, чтобы начать бесплатную неделю.",
    title: "Оформим бесплатную неделю",
    intro:
      "Расскажите о компании и о том, как с вами удобнее связаться. Диспетчер свяжется с вами и найдёт первый груз с комиссией 0%.",
    termsHeading: "Условия",
    terms: [
      "0% за диспетчинг первые 7 дней",
      `Потом ${DISPATCH_PERCENT} с каждого груза`,
      "Без карты и контракта",
      "Только для новых клиентов Trucker HQ, один раз на MC номер",
    ],
    formTitle: "Ваша компания",
    companyName: "Название компании",
    dotOrMc: "DOT или MC номер",
    dotOrMcPlaceholder: "MC-123456",
    contactName: "Ваше имя",
    phone: "Лучший номер телефона",
    phonePlaceholder: "(555) 555-5555",
    email: "Email",
    contactMethod: "Как с вами связаться?",
    methods: { call: "Звонок", text: "SMS", email: "Email", whatsapp: "WhatsApp", telegram: "Telegram" },
    bestTime: "Удобное время для связи",
    bestTimePlaceholder: "Будни после 17:00 CT",
    trucks: "Количество траков",
    notes: "Что-то ещё?",
    notesPlaceholder: "Оборудование, направления, когда хотите начать",
    requiredSuffix: " (обязательно)",
    submit: "Отправить данные",
    submitting: "Отправляем...",
    disclosure: FREE_WEEK_BANNER_COPY.RU.disclosure,
    sentTitle: "Спасибо, всё получили",
    sentBody: "Диспетчер свяжется с вами выбранным способом, чтобы запустить бесплатную неделю.",
    genericError: "Что-то пошло не так. Попробуйте ещё раз через минуту.",
    errors: {
      companyName: "Введите название компании",
      contactName: "Введите ваше имя",
      phone: "Введите номер телефона в США",
      email: "Введите правильный email",
    },
  },
};
