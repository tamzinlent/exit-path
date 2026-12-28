/** All money is in thousands of pounds. */
export interface Offer {
  investment: number;
  equityPercent: number;
}

const INVESTMENTS = [50, 100, 150, 200, 250, 300, 500] as const;
const EQUITY_PERCENTS = [5, 10, 20, 25] as const;
const CHOICES_PER_QUESTION = 3;

/** What the investor is saying the company is worth once their money is in it. */
export function postMoneyValuation({ investment, equityPercent }: Offer): number {
  return (investment * 100) / equityPercent;
}

/** What it was worth before they turned up. */
export function preMoneyValuation(offer: Offer): number {
  return postMoneyValuation(offer) - offer.investment;
}

export function randomOffer(random: () => number = Math.random): Offer {
  return { investment: pick(INVESTMENTS, random), equityPercent: pick(EQUITY_PERCENTS, random) };
}

/** The right answer and two believable wrong ones, smallest first. */
export function valuationChoices(offer: Offer): number[] {
  const answer = postMoneyValuation(offer);
  const { investment, equityPercent } = offer;
  const commonMistakes = [
    answer / 2,
    answer * 2,
    // Multiplying by the percentage when you should divide by it.
    investment * equityPercent,
    answer * 1.5,
    answer / 5,
    answer * 3,
  ];
  const choices = new Set([answer]);
  for (const mistake of commonMistakes) {
    if (choices.size === CHOICES_PER_QUESTION) break;
    if (mistake >= investment && Number.isInteger(mistake)) choices.add(mistake);
  }
  return [...choices].sort((a, b) => a - b);
}

export function formatMoney(thousands: number): string {
  if (thousands < 1000) return `£${thousands}k`;
  const millions = (thousands / 1000).toLocaleString('en-GB', { maximumFractionDigits: 2 });
  return `£${millions}m`;
}

function pick<T>(items: readonly T[], random: () => number): T {
  return items[Math.floor(random() * items.length)] as T;
}
