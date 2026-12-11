// Dispatch pricing, published 2026-12-11. The calculators and the big numbers read these
// constants; the copy (EN and RU) also says "3%" and "6–8%" in words, so a rate change
// needs a search for those strings too.
export const DISPATCH_RATE = 0.03;
/** What most percentage dispatchers charge, low and high end. */
export const MARKET_RATE_LOW = 0.06;
export const MARKET_RATE_HIGH = 0.08;

export function percent(rate: number) {
  return `${Math.round(rate * 100)}%`;
}

export const DISPATCH_PERCENT = percent(DISPATCH_RATE);
export const MARKET_PERCENT_RANGE = `${Math.round(MARKET_RATE_LOW * 100)}–${percent(MARKET_RATE_HIGH)}`;
