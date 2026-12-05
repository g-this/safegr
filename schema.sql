CREATE TABLE IF NOT EXISTS alerts (
    id TEXT PRIMARY KEY,
    reference_code TEXT NOT NULL,
    source_agency TEXT NOT NULL,
    source_url TEXT NOT NULL,
    published_at TEXT NOT NULL,
    domain_type TEXT NOT NULL,
    category_el TEXT NOT NULL,
    category_en TEXT NOT NULL,
    subcategory_el TEXT NOT NULL,
    subcategory_en TEXT NOT NULL,
    nomos_el TEXT NOT NULL,
    origin_country_el TEXT NOT NULL,
    is_import_watchlist INTEGER NOT NULL DEFAULT 0,
    brand_name TEXT NOT NULL,
    product_ref TEXT NOT NULL,
    severity INTEGER NOT NULL,
    title_el TEXT NOT NULL,
    title_en TEXT NOT NULL,
    abstract_el TEXT NOT NULL,
    abstract_en TEXT NOT NULL,
    image_url TEXT,
    image_credit TEXT,
    created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_alerts_nomos ON alerts(nomos_el);
CREATE INDEX IF NOT EXISTS idx_alerts_domain ON alerts(domain_type);
CREATE INDEX IF NOT EXISTS idx_alerts_published ON alerts(published_at DESC);