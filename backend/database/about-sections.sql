-- About page extra sections: one JSON row per section (overview, stand, trust, connect, desks). Edited in Admin > Pages > About.
CREATE TABLE IF NOT EXISTS about_sections (
    section_key VARCHAR(30) NOT NULL,
    data        MEDIUMTEXT  NOT NULL,
    updated_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (section_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- About ecosystem cards: optional button (label + website page). A card with no label shows no button.
ALTER TABLE about_eco_cards
  ADD COLUMN btn_label VARCHAR(60) NULL AFTER description,
  ADD COLUMN btn_page_key VARCHAR(40) NULL AFTER btn_label;
