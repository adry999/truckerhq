import { DISPATCH_PERCENT } from "@/shared/config/pricing";
import type { Locale } from "@/shared/i18n/locale";

// Automatic email to a visitor who claimed the free week and left an email address.
// Wording is pending the owner's approval on the PR. RU strings need native review.

export type OfferEmailCopy = {
  subject: string;
  greeting: string;
  /** `{mc}` is replaced with the claimed MC number. */
  thanks: string;
  termsHeading: string;
  terms: string[];
  ask: string;
  button: string;
  fallback: string;
  closing: string;
  signature: string;
};

export const OFFER_EMAIL_COPY: Record<Locale, OfferEmailCopy> = {
  EN: {
    subject: "Your first week of dispatch is free",
    greeting: "Hi,",
    thanks: "Thanks for claiming your free week with Trucker HQ for MC {mc}.",
    termsHeading: "Here is the offer:",
    terms: [
      "0% dispatch fee on every load for your first 7 days.",
      `After that, our normal fee: ${DISPATCH_PERCENT} of each load.`,
      "No card and no contract.",
      "For new Trucker HQ clients only, once per MC number.",
    ],
    ask: "To get started, send us your company details, the best phone to reach you and how you want us to contact you (call, text, email, WhatsApp or Telegram).",
    button: "Send my details",
    fallback: "If the button does not work, open this link:",
    closing: "A dispatcher will then get in touch to book your first load.",
    signature: "The Trucker HQ team",
  },
  RU: {
    subject: "Первая неделя диспетчинга бесплатно",
    greeting: "Здравствуйте!",
    thanks: "Спасибо, что выбрали бесплатную неделю с Trucker HQ для MC {mc}.",
    termsHeading: "Условия предложения:",
    terms: [
      "0% за диспетчинг с каждого груза первые 7 дней.",
      `Потом обычная ставка: ${DISPATCH_PERCENT} с каждого груза.`,
      "Без карты и без контракта.",
      "Только для новых клиентов Trucker HQ, один раз на MC номер.",
    ],
    ask: "Чтобы начать, отправьте нам данные компании, лучший номер телефона и удобный способ связи (звонок, SMS, email, WhatsApp или Telegram).",
    button: "Отправить данные",
    fallback: "Если кнопка не работает, откройте ссылку:",
    closing: "После этого диспетчер свяжется с вами и найдёт первый груз.",
    signature: "Команда Trucker HQ",
  },
};
