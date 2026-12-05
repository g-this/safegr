"""Official water-supplier sources. One entry per supplier (ΔΕΥΑ / ΕΥΔΑΠ / ΕΥΑΘ ...).

Only supplier domains that were verified to exist are listed. The exact news/announcement page of
each supplier was NOT verified, so `pages` points to the home page; the scraper follows links that
look like water-quality notices. To add a supplier or a better listing page, add / edit an entry:
  name   : supplier name shown on the site
  pages  : pages to scan for notice links (same domain only)
  nomoi  : regional units (exact names from taxonomy.NOMOI) the supplier serves; the AI picks one
  default: used when the notice does not name an area
  verified: optional; set False for secondary / unconfirmed sources -> shown with a warning mark
"""
ATTICA = ["Βορείου Τομέα Αθηνών", "Δυτικού Τομέα Αθηνών", "Κεντρικού Τομέα Αθηνών",
          "Νοτίου Τομέα Αθηνών", "Ανατολικής Αττικής", "Δυτικής Αττικής", "Πειραιώς", "Νήσων"]

SOURCES = [
    {"name": "ΕΥΔΑΠ", "pages": ["https://www.eydap.gr/"], "nomoi": ATTICA, "default": "Κεντρικού Τομέα Αθηνών"},
    {"name": "ΕΥΑΘ", "pages": ["https://www.eyath.gr/"], "nomoi": ["Θεσσαλονίκης"], "default": "Θεσσαλονίκης"},
    {"name": "ΔΕΥΑ Ηρακλείου", "pages": ["https://www.deyah.gr/"], "nomoi": ["Ηρακλείου"], "default": "Ηρακλείου"},
    {"name": "ΔΕΥΑ Πάτρας", "pages": ["https://www.deyap.gr/"], "nomoi": ["Αχαΐας"], "default": "Αχαΐας"},
    {"name": "ΔΕΥΑ Χανίων", "pages": ["https://www.deyach.gr/"], "nomoi": ["Χανίων"], "default": "Χανίων"},
    {"name": "ΔΕΥΑ Ιωαννίνων", "pages": ["https://www.deyai.gr/"], "nomoi": ["Ιωαννίνων"], "default": "Ιωαννίνων"},
    {"name": "ΔΕΥΑ Ναυπλίου", "pages": ["https://deyan.gr/"], "nomoi": ["Αργολίδας"], "default": "Αργολίδας"},
    {"name": "ΔΕΥΑ Ορεστιάδας", "pages": ["https://www.deyao.gr/"], "nomoi": ["Έβρου"], "default": "Έβρου"},
]
