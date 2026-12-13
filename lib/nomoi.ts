export interface Named { el: string; en: string }
export interface Category extends Named {
  domain: 'product' | 'water' | 'hazard';
  icon: string;
  subs: Named[];
}

/** All 74 Περιφερειακές Ενότητες. `el` is the exact value stored in alerts.nomos_el. */
export const NOMOI: Named[] = [
  // Ανατολική Μακεδονία & Θράκη
  { el: 'Δράμας', en: 'Drama' }, { el: 'Έβρου', en: 'Evros' }, { el: 'Καβάλας', en: 'Kavala' },
  { el: 'Ξάνθης', en: 'Xanthi' }, { el: 'Ροδόπης', en: 'Rhodope' }, { el: 'Θάσου', en: 'Thasos' },
  // Κεντρική Μακεδονία
  { el: 'Ημαθίας', en: 'Imathia' }, { el: 'Θεσσαλονίκης', en: 'Thessaloniki' }, { el: 'Κιλκίς', en: 'Kilkis' },
  { el: 'Πέλλας', en: 'Pella' }, { el: 'Πιερίας', en: 'Pieria' }, { el: 'Σερρών', en: 'Serres' },
  { el: 'Χαλκιδικής', en: 'Chalkidiki' },
  // Δυτική Μακεδονία
  { el: 'Γρεβενών', en: 'Grevena' }, { el: 'Καστοριάς', en: 'Kastoria' }, { el: 'Κοζάνης', en: 'Kozani' },
  { el: 'Φλώρινας', en: 'Florina' },
  // Ήπειρος
  { el: 'Άρτας', en: 'Arta' }, { el: 'Θεσπρωτίας', en: 'Thesprotia' }, { el: 'Ιωαννίνων', en: 'Ioannina' },
  { el: 'Πρέβεζας', en: 'Preveza' },
  // Θεσσαλία
  { el: 'Καρδίτσας', en: 'Karditsa' }, { el: 'Λάρισας', en: 'Larissa' }, { el: 'Μαγνησίας', en: 'Magnesia' },
  { el: 'Σποράδων', en: 'Sporades' }, { el: 'Τρικάλων', en: 'Trikala' },
  // Ιόνιοι Νήσοι
  { el: 'Ζακύνθου', en: 'Zakynthos' }, { el: 'Ιθάκης', en: 'Ithaca' }, { el: 'Κέρκυρας', en: 'Corfu' },
  { el: 'Κεφαλληνίας', en: 'Kefalonia' }, { el: 'Λευκάδας', en: 'Lefkada' },
  // Δυτική Ελλάδα
  { el: 'Αιτωλοακαρνανίας', en: 'Aetolia-Acarnania' }, { el: 'Αχαΐας', en: 'Achaea' }, { el: 'Ηλείας', en: 'Elis' },
  // Στερεά Ελλάδα
  { el: 'Βοιωτίας', en: 'Boeotia' }, { el: 'Ευβοίας', en: 'Euboea' }, { el: 'Ευρυτανίας', en: 'Evrytania' },
  { el: 'Φθιώτιδας', en: 'Phthiotis' }, { el: 'Φωκίδας', en: 'Phocis' },
  // Αττική
  { el: 'Βορείου Τομέα Αθηνών', en: 'North Athens' }, { el: 'Δυτικού Τομέα Αθηνών', en: 'West Athens' },
  { el: 'Κεντρικού Τομέα Αθηνών', en: 'Central Athens' }, { el: 'Νοτίου Τομέα Αθηνών', en: 'South Athens' },
  { el: 'Ανατολικής Αττικής', en: 'East Attica' }, { el: 'Δυτικής Αττικής', en: 'West Attica' },
  { el: 'Πειραιώς', en: 'Piraeus' }, { el: 'Νήσων', en: 'Islands (Attica)' },
  // Πελοπόννησος
  { el: 'Αργολίδας', en: 'Argolis' }, { el: 'Αρκαδίας', en: 'Arcadia' }, { el: 'Κορινθίας', en: 'Corinthia' },
  { el: 'Λακωνίας', en: 'Laconia' }, { el: 'Μεσσηνίας', en: 'Messenia' },
  // Βόρειο Αιγαίο
  { el: 'Ικαρίας', en: 'Ikaria' }, { el: 'Λέσβου', en: 'Lesbos' }, { el: 'Λήμνου', en: 'Lemnos' },
  { el: 'Σάμου', en: 'Samos' }, { el: 'Χίου', en: 'Chios' },
  // Νότιο Αιγαίο
  { el: 'Άνδρου', en: 'Andros' }, { el: 'Θήρας', en: 'Thera (Santorini)' }, { el: 'Καλύμνου', en: 'Kalymnos' },
  { el: 'Καρπάθου', en: 'Karpathos-Kasos' }, { el: 'Κέας - Κύθνου', en: 'Kea-Kythnos' }, { el: 'Κω', en: 'Kos' },
  { el: 'Μήλου', en: 'Milos' }, { el: 'Μυκόνου', en: 'Mykonos' }, { el: 'Νάξου', en: 'Naxos' },
  { el: 'Πάρου', en: 'Paros' }, { el: 'Ρόδου', en: 'Rhodes' }, { el: 'Σύρου', en: 'Syros' },
  { el: 'Τήνου', en: 'Tinos' },
  // Κρήτη
  { el: 'Ηρακλείου', en: 'Heraklion' }, { el: 'Λασιθίου', en: 'Lasithi' }, { el: 'Ρεθύμνου', en: 'Rethymno' },
  { el: 'Χανίων', en: 'Chania' },
];

/** URL slug of a region, from its English name: «Thera (Santorini)» → thera-santorini. */
export const nomosSlug = (n: Named) => n.en.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const findNomosBySlug = (slug: string) => NOMOI.find((n) => nomosSlug(n) === slug);

export const findNomos = (el: string) => NOMOI.find((n) => n.el === el);

export const TAXONOMY: Category[] = [
  {
    el: 'Τρόφιμα', en: 'Food', domain: 'product', icon: '🍽️',
    subs: [
      { el: 'Μπισκότα & Αρτοσκευάσματα', en: 'Biscuits & Bakery' },
      { el: 'Γαλακτοκομικά', en: 'Dairy' },
      { el: 'Φρούτα & Λαχανικά', en: 'Fruits & Vegetables' },
      { el: 'Κρέας & Αλλαντικά', en: 'Meat' },
      { el: 'Ψάρια & Θαλασσινά', en: 'Seafood' },
      { el: 'Ξηροί Καρποί & Μπαχαρικά', en: 'Nuts & Spices' },
      { el: 'Βρεφικές Τροφές', en: 'Baby Food' },
    ],
  },
  {
    el: 'Ποτά', en: 'Beverages', domain: 'product', icon: '🥤',
    subs: [
      { el: 'Εμφιαλωμένο Νερό', en: 'Bottled Water' },
      { el: 'Χυμοί & Αναψυκτικά', en: 'Juices & Soft Drinks' },
      { el: 'Αλκοολούχα', en: 'Alcoholic Drinks' },
    ],
  },
  {
    el: 'Καταναλωτικά Προϊόντα', en: 'Consumer Goods', domain: 'product', icon: '🧸',
    subs: [
      { el: 'Παιδικά & Παιχνίδια', en: 'Toys & Kids' },
      { el: 'Οικιακά Σκεύη', en: 'Kitchenware' },
      { el: 'Ηλεκτρικές Συσκευές', en: 'Electronics' },
    ],
  },
  {
    el: 'Οχήματα', en: 'Vehicles', domain: 'product', icon: '🚗',
    subs: [
      { el: 'Αυτοκίνητα', en: 'Cars' },
      { el: 'Μοτοσικλέτες & Ποδήλατα', en: 'Motorcycles & Bikes' },
    ],
  },
  { el: 'Καλλυντικά & Συμπληρώματα', en: 'Cosmetics & Supplements', domain: 'product', icon: '🧴', subs: [] },
  {
    el: 'Φάρμακα & Ιατροτεχνολογικά', en: 'Medicines & Medical Devices', domain: 'product', icon: '💊',
    subs: [
      { el: 'Φάρμακα ανθρώπινης χρήσης', en: 'Human Medicines' },
      { el: 'Κτηνιατρικά Φάρμακα', en: 'Veterinary Medicines' },
      { el: 'Ιατροτεχνολογικά', en: 'Medical Devices' },
    ],
  },
  {
    el: 'Κυβερνοασφάλεια', en: 'Cyber Security', domain: 'product', icon: '🔐',
    subs: [
      { el: 'Διαρροές δεδομένων', en: 'Data breaches' },
      { el: 'Απάτες & Phishing', en: 'Scams & Phishing' },
      { el: 'Ευπάθειες & Ενημερώσεις', en: 'Vulnerabilities & Updates' },
      { el: 'Διακοπές υπηρεσιών', en: 'Service outages' },
    ],
  },
  {
    el: 'Έκτακτα', en: 'Emergencies', domain: 'hazard', icon: '🚨',
    subs: [
      { el: 'Σεισμοί', en: 'Earthquakes' },
      { el: 'Καιρός & Πλημμύρες', en: 'Weather & Floods' },
      { el: 'Διακοπές ρεύματος', en: 'Power cuts' },
    ],
  },
  {
    el: 'Ποιότητα Νερού', en: 'Water Quality', domain: 'water', icon: '💧',
    subs: [
      { el: 'Μικροβιολογικό Νερού', en: 'Microbiological' },
      { el: 'Χημικό / Νιτρικά', en: 'Chemical / Nitrates' },
      { el: 'Προληπτική Διακοπή / Μη Πόσιμο', en: 'Boil-Water / Non-Potable Advisory' },
    ],
  },
];

export const iconFor = (categoryEl: string, domain: string) =>
  TAXONOMY.find((c) => c.el === categoryEl)?.icon ?? (domain === 'water' ? '💧' : '📦');

export type Tab = "product" | "import" | "water" | "health" | "cyber" | "hazard" | "service";
export const HEALTH_CATEGORY = 'Φάρμακα & Ιατροτεχνολογικά';
export const CYBER_CATEGORY = 'Κυβερνοασφάλεια';
export const HAZARD_CATEGORY = 'Έκτακτα';
/** Outages of well-known online services live in the cyber category but have their own tab. */
export const OUTAGE_SUB = 'Διακοπές υπηρεσιών';

/** Sub-category of the water tab backed by the beaches table instead of alerts. */
export const BEACH_SUB = { el: 'Παραλίες', en: 'Beaches' };
