-- FAQ sections. Home FAQs come from "JS_Universal_Homepage_SEO_Content.docx" (questions 5 and 6 are marked [CONFIRM] in the document).
INSERT INTO faq_settings (page_key, heading) VALUES
 ('home', 'JS Universal Groups: Frequently Asked Questions'),
 ('overseas_jobs', 'Frequently Asked Questions'),
 ('real_estate', 'Frequently Asked Questions'),
 ('about', 'Frequently Asked Questions'),
 ('contact', 'Frequently Asked Questions')
ON DUPLICATE KEY UPDATE page_key = page_key;

DELETE FROM faq_items WHERE page_key = 'home';
INSERT INTO faq_items (page_key, question, answer, visible, sort_order) VALUES
 ('home', 'What is JS Universal Group of Companies LLC?', 'JS Universal Group of Companies LLC is a group operating from Dubai and India, with services covering overseas job consultancy for Europe, real estate advisory through Renita Realtors, and charitable initiatives.', 1, 1),
 ('home', 'What overseas job opportunities does JS Universal Groups support?', 'We assist candidates exploring overseas job opportunities in categories such as driving, warehousing, hospitality, technical roles, nursing, general work and manufacturing.', 1, 2),
 ('home', 'Which European countries do you cover for jobs abroad?', 'We currently support opportunities in Poland, Romania, Norway, the Netherlands, the Czech Republic, Bulgaria, Albania and Serbia. Contact our team to confirm current opportunities and destination availability.', 1, 3),
 ('home', 'Does JS Universal Groups help with work permits to work abroad?', 'Yes. As an overseas job consultancy, we help with document verification, work-permit applications and employer-aligned placement. Each country''s authorities approve permits, so we cannot guarantee a permit or a job.', 1, 4),
 ('home', 'Can Indian candidates apply for overseas jobs through JS Universal Groups?', 'Yes. Qualified candidates in India and the UAE can apply. Send your trade, experience and preferred country on WhatsApp or the enquiry form, and our team will tell you which roles may suit you.', 1, 5),
 ('home', 'Can NRIs invest in property in India through Renita Realtors?', 'NRIs can contact Renita Realtors for information about property opportunities in India. Property purchases are subject to applicable Indian laws and regulations, which should be checked for each individual case.', 1, 6),
 ('home', 'How do I contact JS Universal Groups?', 'WhatsApp or call our Dubai office on +971 54 206 8668 or our India desk on +91 63856 07316. You can also email jsuniversalgroupofcompaniesllc@gmail.com or send the enquiry form for a callback.', 1, 7);
