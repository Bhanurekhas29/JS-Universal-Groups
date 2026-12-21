-- About Ecosystem cards: optional custom link, and the Charitable Trust card gets its enquiry button.
ALTER TABLE about_eco_cards ADD COLUMN btn_url VARCHAR(200) NULL AFTER btn_page_key;
UPDATE about_eco_cards SET btn_label = 'Enquire About Charitable Trust', btn_url = '/contact?division=Charitable%20Trust%20Enquiry' WHERE title LIKE 'Charitable Trust%';
