-- Charitable Trust buttons now open the contact form with "Charitable Trust Enquiry" preselected,
-- until the Charitable Trust page is built. (Replaces the earlier hide-charitable-trust-buttons.sql.)
UPDATE division_cards SET btn_label = 'Enquire About Charitable Trust', btn_type = 'custom', btn_url = '/contact?division=Charitable%20Trust%20Enquiry' WHERE btn_page_key = 'charitable_trust';
UPDATE about_sections SET data = JSON_SET(data, '$.btn_label', 'Enquire About Charitable Trust', '$.btn_url', '/contact?division=Charitable%20Trust%20Enquiry') WHERE section_key = 'trust';
