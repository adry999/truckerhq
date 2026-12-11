import type { Locale } from "@/shared/i18n/locale";

export type GrossComparisonCopy = {
  marketHigh: string;
  marketLow: string;
  ours: string;
  rows: [string, string, string][];
  weeklyGross: string;
  dispatcherHead: string;
  perWeekHead: string;
  perYearHead: string;
  footnote: string;
  percentageHead: string;
};

export const GROSS_COMPARISON_COPY: Record<Locale, GrossComparisonCopy> = {
  EN: {
    marketHigh: "8% dispatcher",
    marketLow: "6% dispatcher",
    ours: "Trucker HQ, 3%",
    rows: [
      ["What you pay", "6–8% of every load", "3% of every load"],
      ["Good week", "They take a bigger cut", "You keep half of that cut or more"],
      ["Dispatcher goal", "Bigger gross, any miles", "Loads that make you money"],
      ["Contract", "Often 3–12 months", "Week to week"],
      ["Broker checks", "Sometimes", "Every load"],
      ["Language", "English", "English and Russian"],
    ],
    weeklyGross: "Your weekly gross",
    dispatcherHead: "DISPATCHER",
    perWeekHead: "PER WEEK",
    perYearHead: "PER YEAR",
    footnote: "Per year = 50 working weeks. Same dispatch work, at half the usual cut or less.",
    percentageHead: "MOST DISPATCHERS",
  },
  RU: {
    marketHigh: "Диспетчер за 8%",
    marketLow: "Диспетчер за 6%",
    ours: "Trucker HQ, 3%",
    rows: [
      ["Сколько платите", "6–8% с каждого груза", "3% с каждого груза"],
      ["Хорошая неделя", "Они забирают больше", "Вы платите вдвое меньше или ещё меньше"],
      ["Цель диспетчера", "Больше выручки, любые мили", "Грузы, которые приносят вам деньги"],
      ["Контракт", "Часто 3–12 месяцев", "Неделя за неделей"],
      ["Проверка брокера", "Иногда", "На каждый груз"],
      ["Язык", "Английский", "Английский и русский"],
    ],
    weeklyGross: "Ваша выручка в неделю",
    dispatcherHead: "ДИСПЕТЧЕР",
    perWeekHead: "В НЕДЕЛЮ",
    perYearHead: "В ГОД",
    footnote: "В году = 50 рабочих недель. Та же работа диспетчера — вдвое дешевле обычного или ещё дешевле.",
    percentageHead: "ОБЫЧНО",
  },
};
