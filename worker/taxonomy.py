"""Shared taxonomy. NOMOI is generated from lib/nomoi.ts; keep both in sync."""

NATIONWIDE = "Πανελλαδικά"

NOMOI = {
    "Δράμας": "Drama",
    "Έβρου": "Evros",
    "Καβάλας": "Kavala",
    "Ξάνθης": "Xanthi",
    "Ροδόπης": "Rhodope",
    "Θάσου": "Thasos",
    "Ημαθίας": "Imathia",
    "Θεσσαλονίκης": "Thessaloniki",
    "Κιλκίς": "Kilkis",
    "Πέλλας": "Pella",
    "Πιερίας": "Pieria",
    "Σερρών": "Serres",
    "Χαλκιδικής": "Chalkidiki",
    "Γρεβενών": "Grevena",
    "Καστοριάς": "Kastoria",
    "Κοζάνης": "Kozani",
    "Φλώρινας": "Florina",
    "Άρτας": "Arta",
    "Θεσπρωτίας": "Thesprotia",
    "Ιωαννίνων": "Ioannina",
    "Πρέβεζας": "Preveza",
    "Καρδίτσας": "Karditsa",
    "Λάρισας": "Larissa",
    "Μαγνησίας": "Magnesia",
    "Σποράδων": "Sporades",
    "Τρικάλων": "Trikala",
    "Ζακύνθου": "Zakynthos",
    "Ιθάκης": "Ithaca",
    "Κέρκυρας": "Corfu",
    "Κεφαλληνίας": "Kefalonia",
    "Λευκάδας": "Lefkada",
    "Αιτωλοακαρνανίας": "Aetolia-Acarnania",
    "Αχαΐας": "Achaea",
    "Ηλείας": "Elis",
    "Βοιωτίας": "Boeotia",
    "Ευβοίας": "Euboea",
    "Ευρυτανίας": "Evrytania",
    "Φθιώτιδας": "Phthiotis",
    "Φωκίδας": "Phocis",
    "Βορείου Τομέα Αθηνών": "North Athens",
    "Δυτικού Τομέα Αθηνών": "West Athens",
    "Κεντρικού Τομέα Αθηνών": "Central Athens",
    "Νοτίου Τομέα Αθηνών": "South Athens",
    "Ανατολικής Αττικής": "East Attica",
    "Δυτικής Αττικής": "West Attica",
    "Πειραιώς": "Piraeus",
    "Νήσων": "Islands (Attica)",
    "Αργολίδας": "Argolis",
    "Αρκαδίας": "Arcadia",
    "Κορινθίας": "Corinthia",
    "Λακωνίας": "Laconia",
    "Μεσσηνίας": "Messenia",
    "Ικαρίας": "Ikaria",
    "Λέσβου": "Lesbos",
    "Λήμνου": "Lemnos",
    "Σάμου": "Samos",
    "Χίου": "Chios",
    "Άνδρου": "Andros",
    "Θήρας": "Thera (Santorini)",
    "Καλύμνου": "Kalymnos",
    "Καρπάθου": "Karpathos-Kasos",
    "Κέας - Κύθνου": "Kea-Kythnos",
    "Κω": "Kos",
    "Μήλου": "Milos",
    "Μυκόνου": "Mykonos",
    "Νάξου": "Naxos",
    "Πάρου": "Paros",
    "Ρόδου": "Rhodes",
    "Σύρου": "Syros",
    "Τήνου": "Tinos",
    "Ηρακλείου": "Heraklion",
    "Λασιθίου": "Lasithi",
    "Ρεθύμνου": "Rethymno",
    "Χανίων": "Chania",
}

# category_el -> (category_en, {subcategory_el: subcategory_en})
PRODUCT_TAXONOMY = {
    "Τρόφιμα": ("Food", {
        "Μπισκότα & Αρτοσκευάσματα": "Biscuits & Bakery",
        "Γαλακτοκομικά": "Dairy",
        "Φρούτα & Λαχανικά": "Fruits & Vegetables",
        "Κρέας & Αλλαντικά": "Meat",
        "Ψάρια & Θαλασσινά": "Seafood",
        "Ξηροί Καρποί & Μπαχαρικά": "Nuts & Spices",
        "Βρεφικές Τροφές": "Baby Food",
    }),
    "Ποτά": ("Beverages", {
        "Εμφιαλωμένο Νερό": "Bottled Water",
        "Χυμοί & Αναψυκτικά": "Juices & Soft Drinks",
        "Αλκοολούχα": "Alcoholic Drinks",
    }),
    "Καταναλωτικά Προϊόντα": ("Consumer Goods", {
        "Παιδικά & Παιχνίδια": "Toys & Kids",
        "Οικιακά Σκεύη": "Kitchenware",
        "Ηλεκτρικές Συσκευές": "Electronics",
    }),
    "Φάρμακα & Ιατροτεχνολογικά": ("Medicines & Medical Devices", {
        "Φάρμακα ανθρώπινης χρήσης": "Human Medicines",
        "Κτηνιατρικά Φάρμακα": "Veterinary Medicines",
        "Ιατροτεχνολογικά": "Medical Devices",
    }),
    "Οχήματα": ("Vehicles", {
        "Αυτοκίνητα": "Cars",
        "Μοτοσικλέτες & Ποδήλατα": "Motorcycles & Bikes",
    }),
    # No subcategories in the spec: the subcategory repeats the category.
    "Καλλυντικά & Συμπληρώματα": ("Cosmetics & Supplements", {
        "Καλλυντικά & Συμπληρώματα": "Cosmetics & Supplements",
    }),
}


# Water notices. Names must match TAXONOMY in lib/nomoi.ts.
WATER_CATEGORY = ("Ποιότητα Νερού", "Water Quality")
WATER_SUBS = {
    "microbiological": ("Μικροβιολογικό Νερού", "Microbiological"),
    "chemical": ("Χημικό / Νιτρικά", "Chemical / Nitrates"),
    "advisory": ("Προληπτική Διακοπή / Μη Πόσιμο", "Boil-Water / Non-Potable Advisory"),
}


# Cyber-security incidents. Mirrors the «Κυβερνοασφάλεια» entry in lib/nomoi.ts (kept apart from PRODUCT_TAXONOMY so
# the recall collectors never pick it).
CYBER_CATEGORY = ("Κυβερνοασφάλεια", "Cyber Security")
CYBER_SUBS = {
    "Διαρροές δεδομένων": "Data breaches",
    "Απάτες & Phishing": "Scams & Phishing",
    "Ευπάθειες & Ενημερώσεις": "Vulnerabilities & Updates",
    "Διακοπές υπηρεσιών": "Service outages",
}
