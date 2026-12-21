-- Hide the Charitable Trust buttons until the Charitable Trust page is built.
-- To show them again, type the button text back in Admin > Pages > Home > Divisions and Admin > Pages > About > Charitable Trust.
UPDATE division_cards SET btn_label = '' WHERE btn_page_key = 'charitable_trust';
UPDATE about_sections SET data = JSON_SET(data, '$.btn_label', '') WHERE section_key = 'trust';
