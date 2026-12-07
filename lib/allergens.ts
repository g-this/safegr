/** The 14 EU major allergens with word-start stems in Greek and English (matched after removing accents). */
export interface Allergen { id: string; el: string; en: string; icon: string; stems: string[] }

export const ALLERGENS: Allergen[] = [
  { id: 'gluten', el: 'Γλουτένη', en: 'Gluten', icon: '🌾', stems: ['γλουτεν', 'σιταρ', 'σιτηρ', 'κριθαρ', 'βρωμ', 'σικαλ', 'αλευρ', 'ζυμαρικ', 'μακαρον', 'ψωμ', 'μπισκοτ', 'gluten', 'wheat', 'barley', 'oats?(?![a-z])', 'rye(?![a-z])', 'flour', 'pasta', 'bread', 'biscuit'] },
  { id: 'crustaceans', el: 'Καρκινοειδή', en: 'Crustaceans', icon: '🦐', stems: ['καραβιδ', 'γαριδ', 'αστακ', 'καβουρ', 'crustacean', 'shrimp', 'prawn', 'lobster', 'crab'] },
  { id: 'eggs', el: 'Αυγά', en: 'Eggs', icon: '🥚', stems: ['αυγ(?!ουστ)', 'egg'] },
  { id: 'fish', el: 'Ψάρι', en: 'Fish', icon: '🐟', stems: ['ψαρ', 'τονο', 'σολομ', 'γαυρ', 'σαρδελ', 'μπακαλιαρ', 'fish', 'tuna', 'salmon(?!el)', 'anchov', 'sardine', 'cod(?![a-z])', 'swordfish', 'catfish', 'monkfish', 'trout', 'herring', 'mackerel', 'haddock', 'hake', 'pollock', 'tilapia', 'pangasius', 'sea ?bass', 'sea ?bream', 'ξιφια', 'τσιπουρ', 'λαβρακ', 'μπαρμπουν', 'γοπα', 'κολιο', 'σκουμπρ', 'πεστροφ', 'τιλαπια', 'πανγκασιους'] },
  { id: 'peanuts', el: 'Αράπικα φιστίκια', en: 'Peanuts', icon: '🥜', stems: ['αραπικ', 'φυστικ', 'φιστικ', 'peanut'] },
  { id: 'soy', el: 'Σόγια', en: 'Soy', icon: '🫘', stems: ['σογι', 'soy'] },
  { id: 'milk', el: 'Γάλα / λακτόζη', en: 'Milk / lactose', icon: '🥛', stems: ['γαλα(?![\\p{L}])', 'γαλακτ', 'γιαουρτ', 'τυρι', 'τυρο', 'τυρακ', 'βουτυρ', 'λακτοζ', 'milk', 'dairy', 'cheese', 'yogurt', 'yoghurt', 'butter', 'cream', 'lactose', 'whey'] },
  { id: 'nuts', el: 'Ξηροί καρποί', en: 'Tree nuts', icon: '🌰', stems: ['καρυδ', 'αμυγδαλ', 'φουντουκ', 'κασιου', 'φιστικ', 'πεκαν', 'ξηρ\\p{L}* καρπ', 'nuts?(?![a-z])', 'almond', 'hazelnut', 'walnut', 'cashew', 'pistachio', 'pecan'] },
  { id: 'celery', el: 'Σέλινο', en: 'Celery', icon: '🥬', stems: ['σελιν', 'celery'] },
  { id: 'mustard', el: 'Μουστάρδα', en: 'Mustard', icon: '🟡', stems: ['μουσταρδ', 'mustard'] },
  { id: 'sesame', el: 'Σουσάμι', en: 'Sesame', icon: '⚪', stems: ['σουσαμ', 'ταχιν', 'sesame', 'tahini'] },
  { id: 'sulphites', el: 'Θειώδη', en: 'Sulphites', icon: '🍷', stems: ['θειωδ', 'διοξειδιο του θειου', 'sulphit', 'sulfit', 'sulphur dioxide', 'e22\\d'] },
  { id: 'lupin', el: 'Λούπινο', en: 'Lupin', icon: '🌼', stems: ['λουπιν', 'lupin'] },
  { id: 'molluscs', el: 'Μαλάκια', en: 'Molluscs', icon: '🐙', stems: ['μυδι', 'καλαμαρ', 'χταποδ', 'οστρει', 'σουπι', 'χτενι', 'mollus', 'mussel', 'squid', 'octopus', 'oyster', 'clams?(?![a-z])', 'cuttlefish'] },
];

export const STORAGE_KEY = 'asfales.allergens';

const norm = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/ς/g, 'σ');

const regexes = new Map<string, RegExp>();
const rx = (a: Allergen) => {
  let r = regexes.get(a.id);
  if (!r) {
    r = new RegExp(`(?:^|[^\\p{L}\\d])(?:${a.stems.join('|')})`, 'u');
    regexes.set(a.id, r);
  }
  return r;
};

/** Ids of the selected allergens whose words appear in the text. No match never proves a product is free of an allergen. */
export function matchAllergens(text: string, selected: string[]): string[] {
  const t = norm(text);
  return ALLERGENS.filter((a) => selected.includes(a.id) && rx(a).test(t)).map((a) => a.id);
}

export function loadAllergens(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string' && ALLERGENS.some((a) => a.id === x)) : [];
  } catch {
    return [];
  }
}

/** Food, drinks, and medicines (excipients such as lactose or gluten are sometimes named in notices). */
export const FOOD_CATEGORIES = ['Τρόφιμα', 'Ποτά', 'Φάρμακα & Ιατροτεχνολογικά', 'Καλλυντικά & Συμπληρώματα'];
