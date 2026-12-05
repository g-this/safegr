import type { Tab } from './nomoi';

export interface Ad {
  id: string;
  placements: ('inline' | 'bottom')[];
  tabs?: Tab[];        // omit = all tabs
  nomoi?: string[];    // Greek nomos names (nomos_el); omit = everywhere
  advertiser: string;
  title: { el: string; en: string };
  text: { el: string; en: string };
  cta: { el: string; en: string };
  url: string;         // https only; add your affiliate/tracking link here
  image?: string;      // optional, https or /public path
}

/**
 * Add sponsors / affiliate offers here. Nothing renders while this list is empty.
 * Example:
 * {
 *   id: 'water-filter-1', placements: ['bottom'], tabs: ['water'], advertiser: 'Example Store',
 *   title: { el: 'Φίλτρα νερού για το σπίτι', en: 'Home water filters' },
 *   text: { el: 'Ασφαλές νερό στη βρύση σας.', en: 'Safer water from your tap.' },
 *   cta: { el: 'Δείτε προσφορές', en: 'See offers' }, url: 'https://example.com/?aff=asfales',
 * },
 */
export const ADS: Ad[] = [];

export function pickAd(placement: 'inline' | 'bottom', tab: Tab, nomos?: string): Ad | null {
  return (
    ADS.find(
      (a) =>
        a.placements.includes(placement) &&
        (!a.tabs || a.tabs.includes(tab)) &&
        (!a.nomoi || (!!nomos && a.nomoi.includes(nomos))),
    ) ?? null
  );
}
