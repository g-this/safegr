export type Lang = 'el' | 'en';
export const SITE_URL = 'https://asfales.gr';
export const NATIONWIDE = 'Πανελλαδικά';

const el = {
  tagline: 'Ανακλήσεις προϊόντων & ποιότητα νερού',
  tabProducts: 'Προϊόντα',
  tabWater: 'Νερό',
  tabImports: 'Εισαγόμενα',
  importsNote: 'Ευρωπαϊκές και διεθνείς ειδοποιήσεις για εισαγόμενα προϊόντα. Ελέγξτε αν έχετε το προϊόν στο σπίτι.',
  share: 'Κοινοποίηση',
  copied: 'Ο σύνδεσμος αντιγράφηκε',
  adLabel: 'Διαφήμιση',
  copyright: '© 2026 asfales.gr. Με επιφύλαξη παντός δικαιώματος.',
  nomos: 'Περιφερειακή Ενότητα / Νομός',
  allNomoi: 'Όλη η Ελλάδα',
  nationwideNote: 'Εμφανίζονται και οι πανελλαδικές ανακλήσεις.',
  waterNote: 'Εμφανίζονται μόνο οι ειδοποιήσεις του επιλεγμένου Νομού.',
  categories: 'Κατηγορίες',
  subcategories: 'Υποκατηγορίες',
  all: 'Όλες',
  searchLabel: 'Αναζήτηση',
  searchPlaceholder: 'Προϊόν, εταιρεία, παρτίδα…',
  searchBtn: 'Αναζήτηση',
  nationwide: 'Πανελλαδικά',
  importWatch: 'Ευρωπαϊκός Συναγερμός / Εισαγόμενα',
  productInfo: 'Στοιχεία προϊόντος',
  origin: 'Χώρα προέλευσης',
  source: 'Πηγή',
  refCode: 'Κωδικός αναφοράς',
  published: 'Δημοσίευση',
  openSource: 'Δείτε την επίσημη ανακοίνωση',
  photo: 'Φωτογραφία',
  details: 'Λεπτομέρειες',
  empty: 'Δεν βρέθηκαν ειδοποιήσεις με αυτά τα φίλτρα.',
  more: 'Περισσότερες ειδοποιήσεις',
  back: '← Όλες οι ειδοποιήσεις',
  installTitle: 'Προσθήκη στην Αρχική Οθόνη',
  installText: 'Ανοίξτε το asfales.gr με ένα πάτημα, σαν εφαρμογή.',
  installIos: 'Πατήστε «Κοινοποίηση» στο πρόγραμμα περιήγησης και μετά «Προσθήκη στην Αρχική Οθόνη».',
  installBtn: 'Προσθήκη',
  dismiss: 'Όχι τώρα',
  privacy: 'Απόρρητο & Όροι',
  footer: 'Ενημερωτική υπηρεσία. Δεν αποτελεί ιατρική ή νομική συμβουλή και δεν συνδέεται με επίσημους φορείς.',
  sevPrecaution: 'Προληπτική Ανάκληση',
  sevCaution: 'Προσοχή',
  sevDanger: 'Άμεσος Κίνδυνος Υγείας',
};

export type Key = keyof typeof el;

const en: Record<Key, string> = {
  tagline: 'Product recalls & water quality',
  tabProducts: 'Products',
  tabWater: 'Water',
  tabImports: 'Imports',
  importsNote: 'European and international alerts about imported products. Check whether you have the product at home.',
  share: 'Share',
  copied: 'Link copied',
  adLabel: 'Advertisement',
  copyright: '© 2026 asfales.gr. All rights reserved.',
  nomos: 'Regional unit',
  allNomoi: 'All of Greece',
  nationwideNote: 'Nationwide recalls are shown too.',
  waterNote: 'Only alerts for the selected regional unit are shown.',
  categories: 'Categories',
  subcategories: 'Subcategories',
  all: 'All',
  searchLabel: 'Search',
  searchPlaceholder: 'Product, company, batch…',
  searchBtn: 'Search',
  nationwide: 'Nationwide',
  importWatch: 'European Alert / Imports',
  productInfo: 'Product details',
  origin: 'Country of origin',
  source: 'Source',
  refCode: 'Reference code',
  published: 'Published',
  openSource: 'View the official notice',
  photo: 'Photo',
  details: 'Details',
  empty: 'No alerts match these filters.',
  more: 'More alerts',
  back: '← All alerts',
  installTitle: 'Add to Home Screen',
  installText: 'Open asfales.gr with one tap, like an app.',
  installIos: 'Tap “Share” in your browser, then “Add to Home Screen”.',
  installBtn: 'Add',
  dismiss: 'Not now',
  privacy: 'Privacy & Terms',
  footer: 'Information service only. Not medical or legal advice, and not affiliated with official bodies.',
  sevPrecaution: 'Precautionary recall',
  sevCaution: 'Caution',
  sevDanger: 'Immediate health risk',
};

export const UI: Record<Lang, Record<Key, string>> = { el, en };

export function severityMeta(n: number): { key: Key; bg: string; fg: string } {
  if (n >= 5) return { key: 'sevDanger', bg: '#991B1B', fg: '#FFFFFF' };
  if (n === 4) return { key: 'sevDanger', bg: '#C2410C', fg: '#FFFFFF' };
  if (n === 3) return { key: 'sevCaution', bg: '#F59E0B', fg: '#0F2942' };
  return { key: 'sevPrecaution', bg: '#0F766E', fg: '#FFFFFF' };
}
