-- JS Universal Groups: live database update (run once, in this order).
-- 1. FAQ tables
CREATE TABLE IF NOT EXISTS faq_settings (
    page_key      VARCHAR(40)  NOT NULL,
    heading       VARCHAR(150) NOT NULL,
    visible       TINYINT(1)   NOT NULL DEFAULT 1,
    initial_count TINYINT UNSIGNED NOT NULL DEFAULT 10,
    more_label    VARCHAR(40)  NOT NULL DEFAULT 'Show more',
    less_label    VARCHAR(40)  NOT NULL DEFAULT 'Show less',
    PRIMARY KEY (page_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS faq_items (
    id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
    page_key   VARCHAR(40)  NOT NULL,
    question   VARCHAR(300) NOT NULL,
    answer     TEXT         NOT NULL,
    visible    TINYINT(1)   NOT NULL DEFAULT 1,
    sort_order SMALLINT     NOT NULL DEFAULT 0,
    PRIMARY KEY (id),
    KEY idx_faq_page (page_key, sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
-- home-seo-content
-- Home page content from "JS_Universal_Homepage_SEO_Content.docx" (21 Dec 2026).
-- Items marked [CONFIRM] in the document are NOT included. Run once on a database that already has the seed data.
-- "Inquiry" in the document is written "enquiry" on the website.
-- Hero
UPDATE hero_settings SET
  headline   = 'Overseas Jobs in Europe, Global Real Estate & Social Initiatives',
  paragraph  = 'JS Universal Group of Companies LLC provides overseas job consultancy for European opportunities, real estate advisory through Renita Realtors in Dubai and India, and charitable initiatives supporting community development.',
  btn1_label = 'Explore Overseas Jobs'
WHERE id = 1;
UPDATE hero_slides SET alt = 'Prague skyline with Charles Bridge and the Vltava River at sunset, showing a European city where we help candidates find overseas jobs';
-- Three divisions
UPDATE divisions_settings SET
  heading   = 'Three Core Services. One Trusted Group.',
  paragraph = 'From overseas career opportunities to property advisory and charitable initiatives, JS Universal Groups brings its services together under one organisation.'
WHERE id = 1;
UPDATE division_cards SET
  alt = 'Warehouse team and a forklift loading trucks at a European logistics hub',
  label = 'JS Universal Overseas Jobs & Careers',
  title = 'Overseas Jobs in Europe & Work Permit Support',
  description = 'Get support with work permits, document verification and employer-aligned placements for overseas jobs in Poland, Romania, Norway, the Netherlands, the Czech Republic, Bulgaria, Albania and Serbia.'
WHERE btn_page_key = 'overseas_jobs';
UPDATE division_cards SET
  alt = 'An adult hand passing a red heart to a child''s open hand',
  title = 'Charitable Trust & Community Development',
  description = 'Learn about our charitable initiatives, community development activities and social welfare efforts aimed at supporting communities and creating positive change.',
  side_text = 'Community Initiatives'
WHERE btn_page_key = 'charitable_trust';
UPDATE division_cards SET
  alt = 'Aerial view of modern villas along palm-lined streets in a residential community',
  label = 'Renita Realtors · A Venture of JS Universal Groups'
WHERE btn_page_key = 'real_estate';
-- Target European destinations
UPDATE target_destinations_settings SET
  heading    = 'Explore European Job Destinations',
  paragraph  = 'We assist qualified candidates with documentation and work-permit applications for overseas jobs across key European markets.',
  link_label = 'View All European Job Destinations'
WHERE id = 1;
-- In-demand job categories
UPDATE job_categories_settings SET
  heading   = 'In-Demand Overseas Job Categories',
  paragraph = 'Full documentation, application filing and onboarding support for jobs abroad from our Dubai and India offices.',
  btn_label = 'See All Job Categories'
WHERE id = 1;
UPDATE job_categories SET title = 'Warehouse & Godown Staff' WHERE title = 'Godown & Warehouse Staff';
-- WhatsApp and enquiry banner
UPDATE contact_banner_settings SET
  heading    = 'Take the Next Step Towards Your Career or Property Goals',
  highlight  = 'or Property Goals',
  paragraph  = 'Talk to our Dubai or India consultation desk on WhatsApp, or send an enquiry and we will call you back.',
  form_label = 'Request a Callback'
WHERE id = 1;
-- Header
UPDATE header_links SET label = 'About Us' WHERE page_key = 'about';
UPDATE header_links SET label = 'Contact Us' WHERE page_key = 'contact';
UPDATE header_settings SET button_label = 'Chat on WhatsApp';
-- Footer
UPDATE footer_settings SET description = 'JS Universal Group of Companies LLC brings together overseas job consultancy for Europe, real estate advisory through Renita Realtors, and charitable initiatives. Our teams in Dubai and India help visitors connect with the right service.';
UPDATE footer_items SET label = 'Overseas Jobs' WHERE kind = 'quick' AND page_key = 'overseas_jobs';
UPDATE footer_items SET label = 'Real Estate (Renita Realtors)' WHERE kind = 'quick' AND page_key = 'real_estate';
-- SEO (Admin > Access Control > SEO Settings)
INSERT INTO seo_settings (page_key, meta_title, meta_description) VALUES
 ('home', 'Overseas Jobs in Europe & Real Estate | JS Universal Groups', 'Discover overseas job consultancy for Europe, real estate advisory through Renita Realtors, and charitable initiatives by JS Universal Groups. Contact our team.')
ON DUPLICATE KEY UPDATE meta_title = VALUES(meta_title), meta_description = VALUES(meta_description);
-- faqs-home-content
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
-- page-seo-content
-- Page-wise SEO content for Overseas Jobs, Real Estate, About and Contact (from the four SEO documents; "inquiry" written as "enquiry").
-- Re-runnable: UPDATEs set exact values; FAQ rows are replaced.
-- ===== Meta tags =====
INSERT INTO seo_settings (page_key, meta_title, meta_description) VALUES
 ('overseas_jobs', 'Overseas Jobs & Work Permit Support | JS Universal Groups', 'Explore overseas jobs in Europe with JS Universal Groups. Get eligibility checks, document guidance and work-permit assistance from our Dubai and India teams.'),
 ('real_estate', 'Real Estate in Coimbatore | Renita Realtors', 'Explore villas, approved plots and commercial land in Coimbatore with Renita Realtors. Get property consultation, site visits and registration support.'),
 ('about', 'About JS Universal Groups | Company Profile & Values', 'Get to know JS Universal Group of Companies LLC, operating between Dubai and India across international career mobility, property advisory and community service.'),
 ('contact', 'Contact JS Universal Groups | Jobs & Property Enquiries', 'Contact JS Universal Groups by phone, WhatsApp, email or enquiry form. Reach our Dubai or India team for career, property and trust-related enquiries.')
ON DUPLICATE KEY UPDATE meta_title = VALUES(meta_title), meta_description = VALUES(meta_description);
-- ===== Overseas Jobs =====
UPDATE overseas_hero_settings SET
  pill = 'Overseas Job Consultancy & Work Permit Support',
  heading = 'Overseas Jobs in Europe: Build Your Career with Trusted Guidance',
  paragraph = 'Explore overseas job opportunities across Europe with guidance from our Dubai and India teams. From eligibility checks and document preparation to work-permit application support, we help you understand the steps involved in pursuing a career abroad.',
  alt_1 = 'Smiling candidate carrying a box in a bright office, starting a new job abroad',
  alt_2 = 'Worker in a hard hat and safety vest holding a passport, with famous European landmarks and an aeroplane behind'
WHERE id = 1;
UPDATE job_opps_settings SET
  heading = 'Available Overseas Job Opportunities in Europe',
  subtitle = 'Explore overseas job categories and available opportunities across European destinations.'
WHERE id = 1;
UPDATE job_opps_cards SET description = 'Truck driver jobs: heavy vehicle, trailer and delivery drivers with valid international or convertible licenses.' WHERE title = 'Drivers';
UPDATE job_opps_cards SET title = 'Warehouse & Logistics Staff', description = 'Warehouse jobs for order pickers, inventory sorters, dispatch coordinators and certified forklift operators.' WHERE title IN ('Godown & Warehouse Staff', 'Warehouse & Logistics Staff');
UPDATE job_opps_cards SET description = 'Chef jobs for sous chefs, specialty cuisine cooks, pastry bakers and commercial kitchen assistants.' WHERE title = 'Chefs & Cooks';
UPDATE job_opps_cards SET description = 'Industrial electricians, MIG/TIG welders, CNC operators, HVAC and maintenance technicians.' WHERE title = 'Technical Experts';
UPDATE job_opps_cards SET description = 'General worker jobs: facility support, construction helpers, agricultural staff and site operations.' WHERE title = 'General Workers';
UPDATE job_opps_cards SET description = 'Nursing jobs for registered nurses, eldercare specialists and clinical support staff, with credential guidance.' WHERE title = 'Nurses';
UPDATE job_opps_cards SET description = 'Hotel jobs in front desk, housekeeping supervision, banquet service and resort guest relations.' WHERE title = 'Hotel & Hospitality Staff';
UPDATE job_opps_cards SET description = 'Factory and production jobs: automotive assembly, food processing, packaging line operators and quality inspectors.' WHERE title = 'Manufacturing & Production';
UPDATE support_settings SET
  heading = 'How We Support Your Overseas Job Journey',
  subtitle = 'We guide candidates through the key stages of pursuing overseas employment, from initial eligibility checks and document preparation to application guidance and pre-departure support.',
  notice_text = 'Job and work-permit availability depends on employer requirements, candidate qualifications, destination-country regulations and applicable immigration rules. Job offers, visa sponsorship and permit or visa approvals are not guaranteed. Any sponsorship arrangement will depend on the specific employer and vacancy and should be confirmed in writing before proceeding.'
WHERE id = 1;
UPDATE support_steps SET description = 'We review your skills, qualifications and work experience against the requirements of the role and destination.' WHERE title = 'Profile & Country Matching';
UPDATE support_steps SET description = 'We help you understand the required documents, translations and attestation steps for your selected opportunity.' WHERE title = 'Documentation & Attestation';
UPDATE support_steps SET description = 'Get guidance on work-permit and visa application documents and the relevant submission process. Approval is decided by the respective authorities.' WHERE title = 'Work Permit & Visa Filing';
UPDATE support_steps SET description = 'Receive relevant pre-departure information and guidance on the next steps after the required approvals are in place.' WHERE title = 'Pre-Departure & Joining';
-- ===== Real Estate =====
UPDATE realestate_hero_settings SET
  eyebrow = 'A Venture of JS Universal Groups',
  badge_alt = 'Renita Realtors logo, a venture of JS Universal Groups, Property Land Investment',
  heading = 'Prime Real Estate & Land Investments in Coimbatore',
  paragraph = 'Whether you want a villa in Saravanampatti, DTCP-approved plots on Pollachi Road or commercial land on Avinashi Road, Renita Realtors, real estate consultants in Coimbatore, guide you from site visit to registration.',
  photo_alt = 'Aerial view of modern villas along palm-lined streets, with a city skyline behind'
WHERE id = 1;
UPDATE realestate_portfolio_settings SET
  heading = 'Properties for Sale in Coimbatore – Villas, Plots & Commercial Land',
  subtitle = 'Explore residential villas for sale, DTCP-approved plots and commercial land opportunities across Coimbatore, curated by Renita Realtors.'
WHERE id = 1;
UPDATE realestate_portfolio_cards SET alt = 'Gated community villas with landscaped avenues in Saravanampatti, Coimbatore',
  description = '3 & 4-BHK gated community villas for sale near IT parks, with landscaped avenues, clubhouse access and clear title deeds.', price = 'From ₹85 lakh' WHERE title = 'Saravanampatti & Kalapatti Villas';
UPDATE realestate_portfolio_cards SET alt = 'Aerial view of residential plots near Pollachi Road and Neelambur, Coimbatore',
  description = 'Explore DTCP-approved residential plots for sale near Pollachi Road and Neelambur, Coimbatore, with gated layouts, blacktop roads and drainage facilities.', price = 'From ₹18 lakh' WHERE title = 'Pollachi Road & Neelambur Plots';
UPDATE realestate_portfolio_cards SET alt = 'Commercial land parcels and retail sites along Avinashi Road, Coimbatore',
  description = 'Explore commercial land and commercial properties for sale along Avinashi Road, Coimbatore, including opportunities for retail and industrial development.', price = 'From ₹1.2 crore' WHERE title = 'Avinashi Road Commercial & Land';
UPDATE realestate_form_settings SET
  subtitle = 'Share your preferred Coimbatore locality and budget, and a Renita Realtors advisor will arrange a site visit or send verified layouts.',
  success_text = 'Thank you. A Renita Realtors advisor will contact you soon.'
WHERE id = 1;
UPDATE realestate_form_types SET label = 'Residential Villas (Saravanampatti & Kalapatti)' WHERE label IN ('Residential Villas', 'Residential Villas (Saravanampatti & Kalapatti)');
UPDATE realestate_form_types SET label = 'Approved Plots (Pollachi Road & Neelambur)' WHERE label IN ('Approved Plots', 'Approved Plots (Pollachi Road & Neelambur)');
UPDATE realestate_form_types SET label = 'Commercial Land (Avinashi Road)' WHERE label IN ('Commercial & Land', 'Commercial Land (Avinashi Road)');
INSERT INTO realestate_form_types (label, visible, sort_order)
SELECT 'Not sure yet', 1, 4 FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM realestate_form_types WHERE label = 'Not sure yet');
-- ===== About =====
UPDATE about_hero_settings SET
  paragraph = 'JS Universal Group of Companies LLC operates between Dubai, UAE and India, bringing together international career mobility, property advisory through Renita Realtors, and community service through the JS Universal Groups Charitable Trust.',
  photo_alt = 'JS Universal Groups consultants reviewing property plans and international career brochures in a Dubai office'
WHERE id = 1;
UPDATE about_eco_settings SET heading = 'The JS Universal Group of Companies Ecosystem' WHERE id = 1;
UPDATE about_eco_cards SET description = 'We guide candidates exploring career opportunities in Europe with eligibility guidance, document support and assistance through the application process.' WHERE title = 'Overseas Career Support';
UPDATE about_eco_cards SET description = 'Renita Realtors, a venture of JS Universal Groups, provides property advisory support for individuals and families exploring property and land opportunities.' WHERE title = 'Renita Realtors';
UPDATE about_eco_cards SET description = 'Through the JS Universal Groups Charitable Trust, we aim to contribute to community welfare and support initiatives that create a positive impact.' WHERE title = 'Charitable Trust';
UPDATE about_desks SET description = 'Our Dubai team coordinates international employer partnerships, European career support and property advisory enquiries.' WHERE desk = 'dubai';
UPDATE about_desks SET description = 'Our India team supports candidate enquiries, documentation coordination, property-related enquiries and communication regarding charitable trust activities.' WHERE desk = 'india';
-- ===== Contact =====
UPDATE contact_hero_settings SET
  paragraph = 'Have a question about overseas career opportunities, property services or our charitable trust? Reach the right team through WhatsApp, email or the enquiry form below.',
  photo_alt = 'Wooden letter tiles spelling Contact on a table',
  overlay_enabled = 1
WHERE id = 1;
UPDATE contact_inquiry_settings SET
  dubai_text = 'For European work-permit enquiries, employer coordination and Dubai property-related enquiries, connect with our Dubai team.',
  india_text = 'For candidate documentation, property and land-related enquiries in India, or questions about our charitable trust, connect with our India team.',
  subtitle = 'Select the service you need help with, share your details and our team will direct your enquiry to the appropriate desk.',
  message_hint = 'Share your preferred European country and job role, your property requirements or your question for the trust.',
  success_title = 'Thank you. Your enquiry has been received.',
  success_text = 'Our team will contact you.'
WHERE id = 1;
UPDATE contact_divisions SET label = 'European Overseas Jobs & Work Permit' WHERE sort_order = 1;
UPDATE contact_divisions SET label = 'Property Enquiry: Renita Realtors' WHERE sort_order = 3;
UPDATE contact_divisions SET label = 'Charitable Trust Enquiry' WHERE sort_order = 2;
INSERT INTO contact_divisions (label, visible, sort_order)
SELECT 'General Enquiry', 1, 4 FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM contact_divisions WHERE label = 'General Enquiry');
-- ===== FAQs =====
UPDATE faq_settings SET heading = 'Overseas Jobs: Frequently Asked Questions' WHERE page_key = 'overseas_jobs';
UPDATE faq_settings SET heading = 'Coimbatore Real Estate: Frequently Asked Questions' WHERE page_key = 'real_estate';
UPDATE faq_settings SET heading = 'About JS Universal Groups: Frequently Asked Questions' WHERE page_key = 'about';
UPDATE faq_settings SET heading = 'JS Universal Groups Contact: Frequently Asked Questions' WHERE page_key = 'contact';
DELETE FROM faq_items WHERE page_key IN ('overseas_jobs', 'real_estate', 'about', 'contact');
INSERT INTO faq_items (page_key, question, answer, visible, sort_order) VALUES
 ('overseas_jobs', 'How can I apply for overseas jobs through JS Universal Groups?', 'Explore the job categories listed on this page and select the relevant enquiry option. Share your job role, experience and preferred country with our team. We can then guide you through the applicable eligibility, documentation and application steps.', 1, 1),
 ('overseas_jobs', 'Can Indian candidates apply for jobs abroad through JS Universal Groups?', 'Candidates based in India can contact our India desk to enquire about overseas employment opportunities. Eligibility depends on the job role, qualifications, experience and destination-country requirements.', 1, 2),
 ('overseas_jobs', 'What documents do I need to apply for overseas jobs?', 'Commonly required documents may include a valid passport, experience certificates and relevant educational or trade qualifications. Driving licences, professional registration, translations and attestation may also be required depending on the role and destination.', 1, 3),
 ('overseas_jobs', 'Does JS Universal Groups help with work permits and work visas?', 'Our team provides guidance on document preparation and the work-permit and visa application process. Final decisions are made by the relevant authorities, and approval cannot be guaranteed.', 1, 4),
 ('overseas_jobs', 'Do these jobs come with visa sponsorship?', 'Visa sponsorship depends on the employer, job role and destination-country requirements. Contact our team to check whether sponsorship is included in a specific vacancy before proceeding.', 1, 5),
 ('real_estate', 'What does Renita Realtors offer in Coimbatore?', 'Renita Realtors, a venture of JS Universal Groups, offers residential villas, approved plots and commercial land in Coimbatore. Our real estate consultants arrange property consultation, site visits and document checks from enquiry to registration.', 1, 1),
 ('real_estate', 'Are the residential plots offered by Renita Realtors DTCP-approved?', 'Approval status depends on the individual project. We share the applicable DTCP layout approval details and RERA registration information, where required, for each property. Buyers should independently verify these details before making a purchase.', 1, 2),
 ('real_estate', 'What are the starting prices for villas, plots and commercial land in Coimbatore?', 'Villas start from ₹85 lakh, approved plots from ₹18 lakh and commercial land from ₹1.2 crore. Final prices depend on the property and are confirmed in writing.', 1, 3),
 ('real_estate', 'How do I buy a villa or plot in Coimbatore through Renita Realtors?', 'Share your locality, property type and budget. An advisor sends verified layouts and arranges a site visit. We then help you check the documents and guide you through booking and registration.', 1, 4),
 ('real_estate', 'Which documents should I check before buying land or a plot in Coimbatore?', 'Before purchasing a property, check the title deed, patta, encumbrance certificate and applicable layout approval. For projects covered by RERA, verify the registration details on the official RERA portal. We can help coordinate the document-checking process. For legal verification, consult a qualified property lawyer.', 1, 5),
 ('real_estate', 'Where can I find residential villas for sale in Coimbatore?', 'Renita Realtors features residential villa opportunities in locations such as Saravanampatti and Kalapatti. Contact our team to explore available properties, pricing and site visit options.', 1, 6),
 ('real_estate', 'Does Renita Realtors offer commercial properties in Coimbatore?', 'Yes. Renita Realtors features commercial land and property opportunities, including options along Avinashi Road. Contact our team for current availability and property details.', 1, 7),
 ('about', 'What is JS Universal Group of Companies LLC?', 'JS Universal Group of Companies LLC is a group operating between Dubai, UAE and India, bringing together international career mobility, property advisory through Renita Realtors and community service through its charitable trust.', 1, 1),
 ('about', 'Where is JS Universal Groups based?', 'JS Universal Groups operates between Dubai, UAE and India, with its services and business activities connecting these markets with supported international destinations.', 1, 2),
 ('about', 'What is Renita Realtors?', 'Renita Realtors is a property advisory venture of JS Universal Groups, supporting individuals and families exploring property and land opportunities in its service markets.', 1, 3),
 ('about', 'Does the group have a charitable trust?', 'Yes. Community service is carried out through the JS Universal Groups Charitable Trust.', 1, 4),
 ('about', 'What does the charitable trust do?', 'The trust helps communities and supports education. See the Charitable Trust page for its current charitable works.', 1, 5),
 ('about', 'How can I contact JS Universal Groups?', 'Call or WhatsApp +971 54 206 8668 (Dubai) or +91 63856 07316 (India), or email jsuniversalgroupofcompaniesllc@gmail.com.', 1, 6),
 ('contact', 'What is the JS Universal Groups contact number?', 'You can contact our Dubai desk at +971 54 206 8668 or our India desk at +91 63856 07316.', 1, 1),
 ('contact', 'Can I contact JS Universal Groups on WhatsApp?', 'Yes. Use the Message Dubai Desk or Message India Desk button on this page to start a WhatsApp conversation with the respective team.', 1, 2),
 ('contact', 'What is the JS Universal Groups email address?', 'You can email us at jsuniversalgroupofcompaniesllc@gmail.com for general and service-related enquiries.', 1, 3),
 ('contact', 'How do I contact Renita Realtors?', 'Select Property Enquiry: Renita Realtors in the enquiry form, or contact the relevant desk through WhatsApp.', 1, 4),
 ('contact', 'When will I get a reply?', 'Our team replies to form enquiries within one business day.', 1, 5),
 ('contact', 'What should I include in an overseas jobs enquiry?', 'Share your job role, experience and preferred European country.', 1, 6);
-- overseas-extra-sections
-- Overseas Jobs page: "Who Can Apply" and "European Work Permit Support" sections.
CREATE TABLE IF NOT EXISTS eligibility_settings (
    id       TINYINT UNSIGNED NOT NULL,
    visible  TINYINT(1)   NOT NULL DEFAULT 1,
    heading  VARCHAR(200) NOT NULL,
    subtitle VARCHAR(400) NOT NULL DEFAULT '',
    PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS eligibility_cards (
    id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
    icon        VARCHAR(30)  NOT NULL DEFAULT 'briefcase',
    title       VARCHAR(100) NOT NULL,
    description VARCHAR(300) NOT NULL DEFAULT '',
    visible     TINYINT(1)   NOT NULL DEFAULT 1,
    sort_order  SMALLINT     NOT NULL DEFAULT 0,
    PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS permit_settings (
    id          TINYINT UNSIGNED NOT NULL,
    visible     TINYINT(1)   NOT NULL DEFAULT 1,
    heading     VARCHAR(200) NOT NULL,
    intro       VARCHAR(800) NOT NULL DEFAULT '',
    help_title  VARCHAR(100) NOT NULL DEFAULT '',
    decide_title VARCHAR(100) NOT NULL DEFAULT '',
    footnote    VARCHAR(300) NOT NULL DEFAULT '',
    PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS permit_points (
    id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
    side       ENUM('help','decide') NOT NULL,
    text       VARCHAR(200) NOT NULL,
    visible    TINYINT(1)   NOT NULL DEFAULT 1,
    sort_order SMALLINT     NOT NULL DEFAULT 0,
    PRIMARY KEY (id),
    KEY idx_permit_side (side, sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
INSERT INTO eligibility_settings (id, heading, subtitle) VALUES
 (1, 'Who Can Apply for Overseas Jobs', 'Candidates from India and the UAE can enquire about overseas opportunities based on their skills, qualifications, experience and the requirements of the destination country.')
ON DUPLICATE KEY UPDATE id = id;
INSERT INTO eligibility_cards (icon, title, description, visible, sort_order)
SELECT * FROM (
 SELECT 'users' AS icon, 'Skilled and semi-skilled workers' AS title, 'Opportunities may be available across driving, warehouse, hospitality, technical and production roles.' AS description, 1 AS visible, 1 AS sort_order
 UNION ALL SELECT 'globe', 'A valid passport', 'A valid passport is required, with sufficient validity according to the destination country''s rules.', 1, 2
 UNION ALL SELECT 'filecheck', 'Proof of experience', 'Experience letters, trade certificates or qualification documents may be required, depending on the role.', 1, 3
 UNION ALL SELECT 'stamp', 'Licences and registration', 'Certain roles, including driving and nursing, require destination-specific licences or professional registration.', 1, 4
) t WHERE NOT EXISTS (SELECT 1 FROM eligibility_cards);
INSERT INTO permit_settings (id, heading, intro, help_title, decide_title, footnote) VALUES
 (1, 'European Work Permit Support: What We Do', 'A work permit authorises eligible foreign nationals to work in a country under its applicable rules. Requirements and application procedures vary by destination. Our team provides guidance on document preparation and the application process, while the relevant authorities make the final decision.', 'What we help with', 'What decides the result', 'We give practical support. We do not give legal advice, and we do not guarantee a job, a permit or a visa.')
ON DUPLICATE KEY UPDATE id = id;
INSERT INTO permit_points (side, text, visible, sort_order)
SELECT * FROM (
 SELECT 'help' AS side, 'Eligibility and document requirement checks' AS text, 1 AS visible, 1 AS sort_order
 UNION ALL SELECT 'help', 'Document checklist and attestation guidance', 1, 2
 UNION ALL SELECT 'help', 'Work-permit application assistance', 1, 3
 UNION ALL SELECT 'help', 'Work visa documentation guidance', 1, 4
 UNION ALL SELECT 'help', 'Interview and pre-departure preparation', 1, 5
 UNION ALL SELECT 'decide', 'Employer and vacancy requirements', 1, 1
 UNION ALL SELECT 'decide', 'Candidate qualifications and experience', 1, 2
 UNION ALL SELECT 'decide', 'Destination-country immigration rules', 1, 3
 UNION ALL SELECT 'decide', 'Required documents and supporting evidence', 1, 4
 UNION ALL SELECT 'decide', 'Decisions made by the relevant authorities', 1, 5
) t WHERE NOT EXISTS (SELECT 1 FROM permit_points);
-- realestate-form-fields
-- Real Estate form: Preferred Locality, Budget Range and the consent line.
ALTER TABLE realestate_form_settings ADD COLUMN locality_label VARCHAR(80) NULL AFTER type_label;
ALTER TABLE realestate_form_settings ADD COLUMN locality_hint VARCHAR(80) NULL AFTER locality_label;
ALTER TABLE realestate_form_settings ADD COLUMN budget_label VARCHAR(80) NULL AFTER locality_hint;
ALTER TABLE realestate_form_settings ADD COLUMN budget_hint VARCHAR(80) NULL AFTER budget_label;
ALTER TABLE realestate_form_settings ADD COLUMN consent_enabled TINYINT(1) NOT NULL DEFAULT 1 AFTER email_hint;
ALTER TABLE realestate_form_settings ADD COLUMN consent_text VARCHAR(300) NULL AFTER consent_enabled;
ALTER TABLE realestate_form_settings ADD COLUMN consent_link_label VARCHAR(60) NULL AFTER consent_text;
CREATE TABLE IF NOT EXISTS realestate_form_options (
    id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
    kind       ENUM('locality','budget') NOT NULL,
    label      VARCHAR(150) NOT NULL,
    visible    TINYINT(1)   NOT NULL DEFAULT 1,
    sort_order SMALLINT     NOT NULL DEFAULT 0,
    PRIMARY KEY (id),
    KEY idx_re_opt_kind (kind, sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
-- realestate-form-fields-content
-- Content for the new Real Estate form fields (from JS_Universal_Real_Estate_SEO_Content.docx; budget ranges are suggestions).
UPDATE realestate_form_settings SET
  locality_label = 'Preferred Locality', locality_hint = 'Select a locality',
  budget_label = 'Budget Range', budget_hint = 'Select your budget',
  consent_enabled = 1,
  consent_text = 'I agree that Renita Realtors may contact me on WhatsApp, phone or email about my enquiry.',
  consent_link_label = 'Privacy Policy'
WHERE id = 1;
DELETE FROM realestate_form_options;
INSERT INTO realestate_form_options (kind, label, visible, sort_order)
SELECT * FROM (
 SELECT 'locality' AS kind, 'Saravanampatti' AS label, 1 AS visible, 1 AS sort_order
 UNION ALL SELECT 'locality', 'Kalapatti', 1, 2
 UNION ALL SELECT 'locality', 'Pollachi Road', 1, 3
 UNION ALL SELECT 'locality', 'Neelambur', 1, 4
 UNION ALL SELECT 'locality', 'Avinashi Road', 1, 5
 UNION ALL SELECT 'locality', 'Other', 1, 6
 UNION ALL SELECT 'budget', 'Under ₹18 lakh', 1, 1
 UNION ALL SELECT 'budget', '₹18 lakh to ₹50 lakh', 1, 2
 UNION ALL SELECT 'budget', '₹50 lakh to ₹1 crore', 1, 3
 UNION ALL SELECT 'budget', '₹1 crore to ₹2 crore', 1, 4
 UNION ALL SELECT 'budget', 'Above ₹2 crore', 1, 5
) t WHERE NOT EXISTS (SELECT 1 FROM realestate_form_options);
-- about-sections
-- About page extra sections: one JSON row per section (overview, stand, trust, connect, desks). Edited in Admin > Pages > About.
CREATE TABLE IF NOT EXISTS about_sections (
    section_key VARCHAR(30) NOT NULL,
    data        MEDIUMTEXT  NOT NULL,
    updated_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (section_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
-- About ecosystem cards: optional button (label + website page). A card with no label shows no button.
ALTER TABLE about_eco_cards ADD COLUMN btn_label VARCHAR(60) NULL AFTER description;
ALTER TABLE about_eco_cards ADD COLUMN btn_page_key VARCHAR(40) NULL AFTER btn_label;
-- about-sections-content
-- About page extra sections (from JS_Universal_About_Page_SEO_Content.docx)
INSERT INTO about_sections (section_key, data) VALUES ('overview', '{"visible": true, "heading": "One Group, Three Areas of Focus", "paragraphs": ["JS Universal Group of Companies LLC brings together three distinct areas of work: international career mobility, property advisory through Renita Realtors, and community service through its charitable trust. Each division focuses on its own area while operating under the JS Universal Groups identity.", "With operations between Dubai and India, we aim to make it easier for individuals and businesses to connect with the right team for their requirements."], "profile_title": "Company profile", "rows": [{"label": "Company name", "value": "JS Universal Group of Companies LLC", "visible": true}, {"label": "Offices", "value": "Dubai (UAE) and India", "visible": true}, {"label": "Regions served", "value": "Europe, UAE and India", "visible": true}, {"label": "Business areas", "value": "International career mobility, property advisory through Renita Realtors, and charitable initiatives", "visible": true}, {"label": "Brand line", "value": "Universal Innovation for Your Future", "visible": true}]}') ON DUPLICATE KEY UPDATE section_key = section_key;
INSERT INTO about_sections (section_key, data) VALUES ('stand', '{"visible": true, "heading": "Trust, Experience and Professional Support", "tiles": [{"icon": "handshake", "title": "Trust", "description": "We believe in clear communication, transparent information and setting realistic expectations.", "visible": true}, {"icon": "briefcase", "title": "Experience", "description": "Our divisions focus on their respective fields, helping enquiries reach the right team.", "visible": true}, {"icon": "users", "title": "Professional Support", "description": "We provide accessible communication through our Dubai and India operations desks.", "visible": true}]}') ON DUPLICATE KEY UPDATE section_key = section_key;
INSERT INTO about_sections (section_key, data) VALUES ('trust', '{"visible": true, "heading": "Our Charitable Trust and Community Development", "paragraph": "Community service is an important part of the JS Universal Groups''s work. Through the JS Universal Groups Charitable Trust, we aim to support community development and contribute to initiatives that improve the well-being of people and communities.", "activities_heading": "Our Charitable Activities", "activities": [], "btn_label": "", "btn_page": "charitable_trust", "image": "", "image_alt": ""}') ON DUPLICATE KEY UPDATE section_key = section_key;
INSERT INTO about_sections (section_key, data) VALUES ('connect', '{"visible": true, "heading": "Let''s Connect You With the Right Team", "paragraph": "Whether you''re exploring career opportunities abroad, seeking property advice or learning about our charitable initiatives, our Dubai and India teams are here to guide your enquiry.", "dubai_enabled": true, "dubai_label": "WhatsApp Dubai", "india_enabled": true, "india_label": "WhatsApp India", "contact_enabled": true, "contact_label": "Contact Us"}') ON DUPLICATE KEY UPDATE section_key = section_key;
INSERT INTO about_sections (section_key, data) VALUES ('desks', '{"heading": "Connected Across Dubai and India"}') ON DUPLICATE KEY UPDATE section_key = section_key;
UPDATE about_eco_cards SET btn_label = 'Explore Overseas Jobs', btn_page_key = 'overseas_jobs' WHERE title = 'Overseas Career Support';
UPDATE about_eco_cards SET btn_label = 'Explore Real Estate', btn_page_key = 'real_estate' WHERE title = 'Renita Realtors';
-- eco-card-link
-- About Ecosystem cards: optional custom link, and the Charitable Trust card gets its enquiry button.
ALTER TABLE about_eco_cards ADD COLUMN btn_url VARCHAR(200) NULL AFTER btn_page_key;
UPDATE about_eco_cards SET btn_label = 'Enquire About Charitable Trust', btn_url = '/contact?division=Charitable%20Trust%20Enquiry' WHERE title LIKE 'Charitable Trust%';
-- enable-charitable-trust-enquiry-buttons
-- Charitable Trust buttons now open the contact form with "Charitable Trust Enquiry" preselected,
-- until the Charitable Trust page is built. (Replaces the earlier hide-charitable-trust-buttons.sql.)
UPDATE division_cards SET btn_label = 'Enquire About Charitable Trust', btn_type = 'custom', btn_url = '/contact?division=Charitable%20Trust%20Enquiry' WHERE btn_page_key = 'charitable_trust';
UPDATE about_sections SET data = JSON_SET(data, '$.btn_label', 'Enquire About Charitable Trust', '$.btn_url', '/contact?division=Charitable%20Trust%20Enquiry') WHERE section_key = 'trust';
-- brand name: Groups everywhere, legal name kept
UPDATE `about_desks` SET `description` = REPLACE(REPLACE(REPLACE(REPLACE(`description`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `description` LIKE '%JS Universal Group%';
UPDATE `about_desks` SET `label` = REPLACE(REPLACE(REPLACE(REPLACE(`label`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `label` LIKE '%JS Universal Group%';
UPDATE `about_desks` SET `title` = REPLACE(REPLACE(REPLACE(REPLACE(`title`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `title` LIKE '%JS Universal Group%';
UPDATE `about_desks_settings` SET `less_label` = REPLACE(REPLACE(REPLACE(REPLACE(`less_label`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `less_label` LIKE '%JS Universal Group%';
UPDATE `about_desks_settings` SET `more_label` = REPLACE(REPLACE(REPLACE(REPLACE(`more_label`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `more_label` LIKE '%JS Universal Group%';
UPDATE `about_eco_cards` SET `btn_label` = REPLACE(REPLACE(REPLACE(REPLACE(`btn_label`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `btn_label` LIKE '%JS Universal Group%';
UPDATE `about_eco_cards` SET `btn_page_key` = REPLACE(REPLACE(REPLACE(REPLACE(`btn_page_key`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `btn_page_key` LIKE '%JS Universal Group%';
UPDATE `about_eco_cards` SET `btn_url` = REPLACE(REPLACE(REPLACE(REPLACE(`btn_url`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `btn_url` LIKE '%JS Universal Group%';
UPDATE `about_eco_cards` SET `description` = REPLACE(REPLACE(REPLACE(REPLACE(`description`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `description` LIKE '%JS Universal Group%';
UPDATE `about_eco_cards` SET `icon` = REPLACE(REPLACE(REPLACE(REPLACE(`icon`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `icon` LIKE '%JS Universal Group%';
UPDATE `about_eco_cards` SET `title` = REPLACE(REPLACE(REPLACE(REPLACE(`title`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `title` LIKE '%JS Universal Group%';
UPDATE `about_eco_settings` SET `heading` = REPLACE(REPLACE(REPLACE(REPLACE(`heading`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `heading` LIKE '%JS Universal Group%';
UPDATE `about_eco_settings` SET `less_label` = REPLACE(REPLACE(REPLACE(REPLACE(`less_label`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `less_label` LIKE '%JS Universal Group%';
UPDATE `about_eco_settings` SET `more_label` = REPLACE(REPLACE(REPLACE(REPLACE(`more_label`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `more_label` LIKE '%JS Universal Group%';
UPDATE `about_hero_settings` SET `heading` = REPLACE(REPLACE(REPLACE(REPLACE(`heading`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `heading` LIKE '%JS Universal Group%';
UPDATE `about_hero_settings` SET `paragraph` = REPLACE(REPLACE(REPLACE(REPLACE(`paragraph`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `paragraph` LIKE '%JS Universal Group%';
UPDATE `about_hero_settings` SET `photo` = REPLACE(REPLACE(REPLACE(REPLACE(`photo`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `photo` LIKE '%JS Universal Group%';
UPDATE `about_hero_settings` SET `photo_alt` = REPLACE(REPLACE(REPLACE(REPLACE(`photo_alt`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `photo_alt` LIKE '%JS Universal Group%';
UPDATE `about_hero_settings` SET `pill` = REPLACE(REPLACE(REPLACE(REPLACE(`pill`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `pill` LIKE '%JS Universal Group%';
UPDATE `about_sections` SET `data` = REPLACE(REPLACE(REPLACE(REPLACE(`data`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `data` LIKE '%JS Universal Group%';
UPDATE `about_sections` SET `section_key` = REPLACE(REPLACE(REPLACE(REPLACE(`section_key`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `section_key` LIKE '%JS Universal Group%';
UPDATE `brand_settings` SET `admin_logo` = REPLACE(REPLACE(REPLACE(REPLACE(`admin_logo`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `admin_logo` LIKE '%JS Universal Group%';
UPDATE `brand_settings` SET `credit_company` = REPLACE(REPLACE(REPLACE(REPLACE(`credit_company`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `credit_company` LIKE '%JS Universal Group%';
UPDATE `brand_settings` SET `credit_link` = REPLACE(REPLACE(REPLACE(REPLACE(`credit_link`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `credit_link` LIKE '%JS Universal Group%';
UPDATE `brand_settings` SET `favicon` = REPLACE(REPLACE(REPLACE(REPLACE(`favicon`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `favicon` LIKE '%JS Universal Group%';
UPDATE `brand_settings` SET `footer_logo` = REPLACE(REPLACE(REPLACE(REPLACE(`footer_logo`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `footer_logo` LIKE '%JS Universal Group%';
UPDATE `brand_settings` SET `header_logo` = REPLACE(REPLACE(REPLACE(REPLACE(`header_logo`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `header_logo` LIKE '%JS Universal Group%';
UPDATE `brand_settings` SET `slogan` = REPLACE(REPLACE(REPLACE(REPLACE(`slogan`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `slogan` LIKE '%JS Universal Group%';
UPDATE `brand_settings` SET `website_name` = REPLACE(REPLACE(REPLACE(REPLACE(`website_name`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `website_name` LIKE '%JS Universal Group%';
UPDATE `contact_banner_settings` SET `dubai_label` = REPLACE(REPLACE(REPLACE(REPLACE(`dubai_label`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `dubai_label` LIKE '%JS Universal Group%';
UPDATE `contact_banner_settings` SET `form_label` = REPLACE(REPLACE(REPLACE(REPLACE(`form_label`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `form_label` LIKE '%JS Universal Group%';
UPDATE `contact_banner_settings` SET `form_page_key` = REPLACE(REPLACE(REPLACE(REPLACE(`form_page_key`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `form_page_key` LIKE '%JS Universal Group%';
UPDATE `contact_banner_settings` SET `form_url` = REPLACE(REPLACE(REPLACE(REPLACE(`form_url`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `form_url` LIKE '%JS Universal Group%';
UPDATE `contact_banner_settings` SET `heading` = REPLACE(REPLACE(REPLACE(REPLACE(`heading`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `heading` LIKE '%JS Universal Group%';
UPDATE `contact_banner_settings` SET `highlight` = REPLACE(REPLACE(REPLACE(REPLACE(`highlight`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `highlight` LIKE '%JS Universal Group%';
UPDATE `contact_banner_settings` SET `india_label` = REPLACE(REPLACE(REPLACE(REPLACE(`india_label`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `india_label` LIKE '%JS Universal Group%';
UPDATE `contact_banner_settings` SET `paragraph` = REPLACE(REPLACE(REPLACE(REPLACE(`paragraph`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `paragraph` LIKE '%JS Universal Group%';
UPDATE `contact_divisions` SET `label` = REPLACE(REPLACE(REPLACE(REPLACE(`label`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `label` LIKE '%JS Universal Group%';
UPDATE `contact_hero_settings` SET `heading` = REPLACE(REPLACE(REPLACE(REPLACE(`heading`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `heading` LIKE '%JS Universal Group%';
UPDATE `contact_hero_settings` SET `paragraph` = REPLACE(REPLACE(REPLACE(REPLACE(`paragraph`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `paragraph` LIKE '%JS Universal Group%';
UPDATE `contact_hero_settings` SET `photo` = REPLACE(REPLACE(REPLACE(REPLACE(`photo`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `photo` LIKE '%JS Universal Group%';
UPDATE `contact_hero_settings` SET `photo_alt` = REPLACE(REPLACE(REPLACE(REPLACE(`photo_alt`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `photo_alt` LIKE '%JS Universal Group%';
UPDATE `contact_hero_settings` SET `pill` = REPLACE(REPLACE(REPLACE(REPLACE(`pill`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `pill` LIKE '%JS Universal Group%';
UPDATE `contact_inquiry_settings` SET `again_label` = REPLACE(REPLACE(REPLACE(REPLACE(`again_label`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `again_label` LIKE '%JS Universal Group%';
UPDATE `contact_inquiry_settings` SET `bg_image` = REPLACE(REPLACE(REPLACE(REPLACE(`bg_image`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `bg_image` LIKE '%JS Universal Group%';
UPDATE `contact_inquiry_settings` SET `btn_label` = REPLACE(REPLACE(REPLACE(REPLACE(`btn_label`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `btn_label` LIKE '%JS Universal Group%';
UPDATE `contact_inquiry_settings` SET `division_label` = REPLACE(REPLACE(REPLACE(REPLACE(`division_label`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `division_label` LIKE '%JS Universal Group%';
UPDATE `contact_inquiry_settings` SET `dubai_btn` = REPLACE(REPLACE(REPLACE(REPLACE(`dubai_btn`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `dubai_btn` LIKE '%JS Universal Group%';
UPDATE `contact_inquiry_settings` SET `dubai_icon` = REPLACE(REPLACE(REPLACE(REPLACE(`dubai_icon`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `dubai_icon` LIKE '%JS Universal Group%';
UPDATE `contact_inquiry_settings` SET `dubai_text` = REPLACE(REPLACE(REPLACE(REPLACE(`dubai_text`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `dubai_text` LIKE '%JS Universal Group%';
UPDATE `contact_inquiry_settings` SET `dubai_title` = REPLACE(REPLACE(REPLACE(REPLACE(`dubai_title`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `dubai_title` LIKE '%JS Universal Group%';
UPDATE `contact_inquiry_settings` SET `email_field_label` = REPLACE(REPLACE(REPLACE(REPLACE(`email_field_label`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `email_field_label` LIKE '%JS Universal Group%';
UPDATE `contact_inquiry_settings` SET `email_hint` = REPLACE(REPLACE(REPLACE(REPLACE(`email_hint`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `email_hint` LIKE '%JS Universal Group%';
UPDATE `contact_inquiry_settings` SET `email_label` = REPLACE(REPLACE(REPLACE(REPLACE(`email_label`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `email_label` LIKE '%JS Universal Group%';
UPDATE `contact_inquiry_settings` SET `heading` = REPLACE(REPLACE(REPLACE(REPLACE(`heading`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `heading` LIKE '%JS Universal Group%';
UPDATE `contact_inquiry_settings` SET `india_btn` = REPLACE(REPLACE(REPLACE(REPLACE(`india_btn`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `india_btn` LIKE '%JS Universal Group%';
UPDATE `contact_inquiry_settings` SET `india_icon` = REPLACE(REPLACE(REPLACE(REPLACE(`india_icon`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `india_icon` LIKE '%JS Universal Group%';
UPDATE `contact_inquiry_settings` SET `india_text` = REPLACE(REPLACE(REPLACE(REPLACE(`india_text`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `india_text` LIKE '%JS Universal Group%';
UPDATE `contact_inquiry_settings` SET `india_title` = REPLACE(REPLACE(REPLACE(REPLACE(`india_title`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `india_title` LIKE '%JS Universal Group%';
UPDATE `contact_inquiry_settings` SET `message_hint` = REPLACE(REPLACE(REPLACE(REPLACE(`message_hint`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `message_hint` LIKE '%JS Universal Group%';
UPDATE `contact_inquiry_settings` SET `message_label` = REPLACE(REPLACE(REPLACE(REPLACE(`message_label`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `message_label` LIKE '%JS Universal Group%';
UPDATE `contact_inquiry_settings` SET `name_hint` = REPLACE(REPLACE(REPLACE(REPLACE(`name_hint`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `name_hint` LIKE '%JS Universal Group%';
UPDATE `contact_inquiry_settings` SET `name_label` = REPLACE(REPLACE(REPLACE(REPLACE(`name_label`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `name_label` LIKE '%JS Universal Group%';
UPDATE `contact_inquiry_settings` SET `phone_hint` = REPLACE(REPLACE(REPLACE(REPLACE(`phone_hint`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `phone_hint` LIKE '%JS Universal Group%';
UPDATE `contact_inquiry_settings` SET `phone_label` = REPLACE(REPLACE(REPLACE(REPLACE(`phone_label`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `phone_label` LIKE '%JS Universal Group%';
UPDATE `contact_inquiry_settings` SET `subtitle` = REPLACE(REPLACE(REPLACE(REPLACE(`subtitle`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `subtitle` LIKE '%JS Universal Group%';
UPDATE `contact_inquiry_settings` SET `success_text` = REPLACE(REPLACE(REPLACE(REPLACE(`success_text`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `success_text` LIKE '%JS Universal Group%';
UPDATE `contact_inquiry_settings` SET `success_title` = REPLACE(REPLACE(REPLACE(REPLACE(`success_title`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `success_title` LIKE '%JS Universal Group%';
UPDATE `division_cards` SET `alt` = REPLACE(REPLACE(REPLACE(REPLACE(`alt`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `alt` LIKE '%JS Universal Group%';
UPDATE `division_cards` SET `btn_label` = REPLACE(REPLACE(REPLACE(REPLACE(`btn_label`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `btn_label` LIKE '%JS Universal Group%';
UPDATE `division_cards` SET `btn_page_key` = REPLACE(REPLACE(REPLACE(REPLACE(`btn_page_key`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `btn_page_key` LIKE '%JS Universal Group%';
UPDATE `division_cards` SET `btn_url` = REPLACE(REPLACE(REPLACE(REPLACE(`btn_url`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `btn_url` LIKE '%JS Universal Group%';
UPDATE `division_cards` SET `description` = REPLACE(REPLACE(REPLACE(REPLACE(`description`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `description` LIKE '%JS Universal Group%';
UPDATE `division_cards` SET `image` = REPLACE(REPLACE(REPLACE(REPLACE(`image`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `image` LIKE '%JS Universal Group%';
UPDATE `division_cards` SET `label` = REPLACE(REPLACE(REPLACE(REPLACE(`label`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `label` LIKE '%JS Universal Group%';
UPDATE `division_cards` SET `side_text` = REPLACE(REPLACE(REPLACE(REPLACE(`side_text`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `side_text` LIKE '%JS Universal Group%';
UPDATE `division_cards` SET `title` = REPLACE(REPLACE(REPLACE(REPLACE(`title`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `title` LIKE '%JS Universal Group%';
UPDATE `divisions_settings` SET `bg_image` = REPLACE(REPLACE(REPLACE(REPLACE(`bg_image`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `bg_image` LIKE '%JS Universal Group%';
UPDATE `divisions_settings` SET `heading` = REPLACE(REPLACE(REPLACE(REPLACE(`heading`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `heading` LIKE '%JS Universal Group%';
UPDATE `divisions_settings` SET `paragraph` = REPLACE(REPLACE(REPLACE(REPLACE(`paragraph`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `paragraph` LIKE '%JS Universal Group%';
UPDATE `eligibility_cards` SET `description` = REPLACE(REPLACE(REPLACE(REPLACE(`description`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `description` LIKE '%JS Universal Group%';
UPDATE `eligibility_cards` SET `icon` = REPLACE(REPLACE(REPLACE(REPLACE(`icon`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `icon` LIKE '%JS Universal Group%';
UPDATE `eligibility_cards` SET `title` = REPLACE(REPLACE(REPLACE(REPLACE(`title`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `title` LIKE '%JS Universal Group%';
UPDATE `eligibility_settings` SET `heading` = REPLACE(REPLACE(REPLACE(REPLACE(`heading`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `heading` LIKE '%JS Universal Group%';
UPDATE `eligibility_settings` SET `subtitle` = REPLACE(REPLACE(REPLACE(REPLACE(`subtitle`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `subtitle` LIKE '%JS Universal Group%';
UPDATE `enquiries` SET `division` = REPLACE(REPLACE(REPLACE(REPLACE(`division`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `division` LIKE '%JS Universal Group%';
UPDATE `enquiries` SET `email` = REPLACE(REPLACE(REPLACE(REPLACE(`email`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `email` LIKE '%JS Universal Group%';
UPDATE `enquiries` SET `email_error` = REPLACE(REPLACE(REPLACE(REPLACE(`email_error`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `email_error` LIKE '%JS Universal Group%';
UPDATE `enquiries` SET `ip_address` = REPLACE(REPLACE(REPLACE(REPLACE(`ip_address`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `ip_address` LIKE '%JS Universal Group%';
UPDATE `enquiries` SET `message` = REPLACE(REPLACE(REPLACE(REPLACE(`message`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `message` LIKE '%JS Universal Group%';
UPDATE `enquiries` SET `name` = REPLACE(REPLACE(REPLACE(REPLACE(`name`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `name` LIKE '%JS Universal Group%';
UPDATE `enquiries` SET `phone` = REPLACE(REPLACE(REPLACE(REPLACE(`phone`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `phone` LIKE '%JS Universal Group%';
UPDATE `enquiries` SET `source` = REPLACE(REPLACE(REPLACE(REPLACE(`source`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `source` LIKE '%JS Universal Group%';
UPDATE `enquiry_attempts` SET `ip_address` = REPLACE(REPLACE(REPLACE(REPLACE(`ip_address`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `ip_address` LIKE '%JS Universal Group%';
UPDATE `faq_items` SET `answer` = REPLACE(REPLACE(REPLACE(REPLACE(`answer`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `answer` LIKE '%JS Universal Group%';
UPDATE `faq_items` SET `page_key` = REPLACE(REPLACE(REPLACE(REPLACE(`page_key`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `page_key` LIKE '%JS Universal Group%';
UPDATE `faq_items` SET `question` = REPLACE(REPLACE(REPLACE(REPLACE(`question`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `question` LIKE '%JS Universal Group%';
UPDATE `faq_settings` SET `heading` = REPLACE(REPLACE(REPLACE(REPLACE(`heading`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `heading` LIKE '%JS Universal Group%';
UPDATE `faq_settings` SET `less_label` = REPLACE(REPLACE(REPLACE(REPLACE(`less_label`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `less_label` LIKE '%JS Universal Group%';
UPDATE `faq_settings` SET `more_label` = REPLACE(REPLACE(REPLACE(REPLACE(`more_label`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `more_label` LIKE '%JS Universal Group%';
UPDATE `faq_settings` SET `page_key` = REPLACE(REPLACE(REPLACE(REPLACE(`page_key`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `page_key` LIKE '%JS Universal Group%';
UPDATE `floating_icons` SET `label` = REPLACE(REPLACE(REPLACE(REPLACE(`label`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `label` LIKE '%JS Universal Group%';
UPDATE `floating_icons` SET `message` = REPLACE(REPLACE(REPLACE(REPLACE(`message`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `message` LIKE '%JS Universal Group%';
UPDATE `footer_items` SET `label` = REPLACE(REPLACE(REPLACE(REPLACE(`label`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `label` LIKE '%JS Universal Group%';
UPDATE `footer_items` SET `page_key` = REPLACE(REPLACE(REPLACE(REPLACE(`page_key`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `page_key` LIKE '%JS Universal Group%';
UPDATE `footer_items` SET `tone` = REPLACE(REPLACE(REPLACE(REPLACE(`tone`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `tone` LIKE '%JS Universal Group%';
UPDATE `footer_items` SET `url` = REPLACE(REPLACE(REPLACE(REPLACE(`url`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `url` LIKE '%JS Universal Group%';
UPDATE `footer_settings` SET `copyright_text` = REPLACE(REPLACE(REPLACE(REPLACE(`copyright_text`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `copyright_text` LIKE '%JS Universal Group%';
UPDATE `footer_settings` SET `description` = REPLACE(REPLACE(REPLACE(REPLACE(`description`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `description` LIKE '%JS Universal Group%';
UPDATE `footer_settings` SET `destinations_title` = REPLACE(REPLACE(REPLACE(REPLACE(`destinations_title`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `destinations_title` LIKE '%JS Universal Group%';
UPDATE `footer_settings` SET `first_office_text` = REPLACE(REPLACE(REPLACE(REPLACE(`first_office_text`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `first_office_text` LIKE '%JS Universal Group%';
UPDATE `footer_settings` SET `hours_text` = REPLACE(REPLACE(REPLACE(REPLACE(`hours_text`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `hours_text` LIKE '%JS Universal Group%';
UPDATE `footer_settings` SET `offices_title` = REPLACE(REPLACE(REPLACE(REPLACE(`offices_title`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `offices_title` LIKE '%JS Universal Group%';
UPDATE `footer_settings` SET `quick_links_title` = REPLACE(REPLACE(REPLACE(REPLACE(`quick_links_title`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `quick_links_title` LIKE '%JS Universal Group%';
UPDATE `footer_settings` SET `second_office_text` = REPLACE(REPLACE(REPLACE(REPLACE(`second_office_text`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `second_office_text` LIKE '%JS Universal Group%';
UPDATE `footer_settings` SET `social_facebook` = REPLACE(REPLACE(REPLACE(REPLACE(`social_facebook`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `social_facebook` LIKE '%JS Universal Group%';
UPDATE `footer_settings` SET `social_instagram` = REPLACE(REPLACE(REPLACE(REPLACE(`social_instagram`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `social_instagram` LIKE '%JS Universal Group%';
UPDATE `footer_settings` SET `social_linkedin` = REPLACE(REPLACE(REPLACE(REPLACE(`social_linkedin`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `social_linkedin` LIKE '%JS Universal Group%';
UPDATE `footer_settings` SET `social_twitter` = REPLACE(REPLACE(REPLACE(REPLACE(`social_twitter`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `social_twitter` LIKE '%JS Universal Group%';
UPDATE `footer_settings` SET `social_youtube` = REPLACE(REPLACE(REPLACE(REPLACE(`social_youtube`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `social_youtube` LIKE '%JS Universal Group%';
UPDATE `header_links` SET `label` = REPLACE(REPLACE(REPLACE(REPLACE(`label`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `label` LIKE '%JS Universal Group%';
UPDATE `header_links` SET `page_key` = REPLACE(REPLACE(REPLACE(REPLACE(`page_key`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `page_key` LIKE '%JS Universal Group%';
UPDATE `header_settings` SET `button_label` = REPLACE(REPLACE(REPLACE(REPLACE(`button_label`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `button_label` LIKE '%JS Universal Group%';
UPDATE `header_settings` SET `desk_menu_title` = REPLACE(REPLACE(REPLACE(REPLACE(`desk_menu_title`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `desk_menu_title` LIKE '%JS Universal Group%';
UPDATE `header_settings` SET `dubai_desk_name` = REPLACE(REPLACE(REPLACE(REPLACE(`dubai_desk_name`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `dubai_desk_name` LIKE '%JS Universal Group%';
UPDATE `header_settings` SET `dubai_label` = REPLACE(REPLACE(REPLACE(REPLACE(`dubai_label`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `dubai_label` LIKE '%JS Universal Group%';
UPDATE `header_settings` SET `dubai_number` = REPLACE(REPLACE(REPLACE(REPLACE(`dubai_number`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `dubai_number` LIKE '%JS Universal Group%';
UPDATE `header_settings` SET `india_desk_name` = REPLACE(REPLACE(REPLACE(REPLACE(`india_desk_name`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `india_desk_name` LIKE '%JS Universal Group%';
UPDATE `header_settings` SET `india_label` = REPLACE(REPLACE(REPLACE(REPLACE(`india_label`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `india_label` LIKE '%JS Universal Group%';
UPDATE `header_settings` SET `india_number` = REPLACE(REPLACE(REPLACE(REPLACE(`india_number`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `india_number` LIKE '%JS Universal Group%';
UPDATE `header_settings` SET `strip_email` = REPLACE(REPLACE(REPLACE(REPLACE(`strip_email`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `strip_email` LIKE '%JS Universal Group%';
UPDATE `header_settings` SET `strip_text` = REPLACE(REPLACE(REPLACE(REPLACE(`strip_text`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `strip_text` LIKE '%JS Universal Group%';
UPDATE `header_settings` SET `whatsapp_message` = REPLACE(REPLACE(REPLACE(REPLACE(`whatsapp_message`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `whatsapp_message` LIKE '%JS Universal Group%';
UPDATE `hero_settings` SET `btn1_label` = REPLACE(REPLACE(REPLACE(REPLACE(`btn1_label`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `btn1_label` LIKE '%JS Universal Group%';
UPDATE `hero_settings` SET `btn1_page_key` = REPLACE(REPLACE(REPLACE(REPLACE(`btn1_page_key`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `btn1_page_key` LIKE '%JS Universal Group%';
UPDATE `hero_settings` SET `btn1_url` = REPLACE(REPLACE(REPLACE(REPLACE(`btn1_url`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `btn1_url` LIKE '%JS Universal Group%';
UPDATE `hero_settings` SET `btn2_label` = REPLACE(REPLACE(REPLACE(REPLACE(`btn2_label`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `btn2_label` LIKE '%JS Universal Group%';
UPDATE `hero_settings` SET `btn2_page_key` = REPLACE(REPLACE(REPLACE(REPLACE(`btn2_page_key`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `btn2_page_key` LIKE '%JS Universal Group%';
UPDATE `hero_settings` SET `btn2_url` = REPLACE(REPLACE(REPLACE(REPLACE(`btn2_url`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `btn2_url` LIKE '%JS Universal Group%';
UPDATE `hero_settings` SET `headline` = REPLACE(REPLACE(REPLACE(REPLACE(`headline`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `headline` LIKE '%JS Universal Group%';
UPDATE `hero_settings` SET `paragraph` = REPLACE(REPLACE(REPLACE(REPLACE(`paragraph`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `paragraph` LIKE '%JS Universal Group%';
UPDATE `hero_settings` SET `pill_text` = REPLACE(REPLACE(REPLACE(REPLACE(`pill_text`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `pill_text` LIKE '%JS Universal Group%';
UPDATE `hero_settings` SET `side_text` = REPLACE(REPLACE(REPLACE(REPLACE(`side_text`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `side_text` LIKE '%JS Universal Group%';
UPDATE `hero_slides` SET `alt` = REPLACE(REPLACE(REPLACE(REPLACE(`alt`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `alt` LIKE '%JS Universal Group%';
UPDATE `hero_slides` SET `image` = REPLACE(REPLACE(REPLACE(REPLACE(`image`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `image` LIKE '%JS Universal Group%';
UPDATE `hero_slides` SET `number` = REPLACE(REPLACE(REPLACE(REPLACE(`number`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `number` LIKE '%JS Universal Group%';
UPDATE `hero_slides` SET `text` = REPLACE(REPLACE(REPLACE(REPLACE(`text`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `text` LIKE '%JS Universal Group%';
UPDATE `hero_slides` SET `title` = REPLACE(REPLACE(REPLACE(REPLACE(`title`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `title` LIKE '%JS Universal Group%';
UPDATE `job_categories` SET `description` = REPLACE(REPLACE(REPLACE(REPLACE(`description`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `description` LIKE '%JS Universal Group%';
UPDATE `job_categories` SET `icon` = REPLACE(REPLACE(REPLACE(REPLACE(`icon`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `icon` LIKE '%JS Universal Group%';
UPDATE `job_categories` SET `title` = REPLACE(REPLACE(REPLACE(REPLACE(`title`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `title` LIKE '%JS Universal Group%';
UPDATE `job_categories_settings` SET `bg_image` = REPLACE(REPLACE(REPLACE(REPLACE(`bg_image`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `bg_image` LIKE '%JS Universal Group%';
UPDATE `job_categories_settings` SET `btn_label` = REPLACE(REPLACE(REPLACE(REPLACE(`btn_label`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `btn_label` LIKE '%JS Universal Group%';
UPDATE `job_categories_settings` SET `btn_page_key` = REPLACE(REPLACE(REPLACE(REPLACE(`btn_page_key`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `btn_page_key` LIKE '%JS Universal Group%';
UPDATE `job_categories_settings` SET `btn_url` = REPLACE(REPLACE(REPLACE(REPLACE(`btn_url`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `btn_url` LIKE '%JS Universal Group%';
UPDATE `job_categories_settings` SET `heading` = REPLACE(REPLACE(REPLACE(REPLACE(`heading`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `heading` LIKE '%JS Universal Group%';
UPDATE `job_categories_settings` SET `less_label` = REPLACE(REPLACE(REPLACE(REPLACE(`less_label`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `less_label` LIKE '%JS Universal Group%';
UPDATE `job_categories_settings` SET `more_label` = REPLACE(REPLACE(REPLACE(REPLACE(`more_label`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `more_label` LIKE '%JS Universal Group%';
UPDATE `job_categories_settings` SET `paragraph` = REPLACE(REPLACE(REPLACE(REPLACE(`paragraph`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `paragraph` LIKE '%JS Universal Group%';
UPDATE `job_opps_cards` SET `btn_label` = REPLACE(REPLACE(REPLACE(REPLACE(`btn_label`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `btn_label` LIKE '%JS Universal Group%';
UPDATE `job_opps_cards` SET `description` = REPLACE(REPLACE(REPLACE(REPLACE(`description`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `description` LIKE '%JS Universal Group%';
UPDATE `job_opps_cards` SET `icon` = REPLACE(REPLACE(REPLACE(REPLACE(`icon`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `icon` LIKE '%JS Universal Group%';
UPDATE `job_opps_cards` SET `tag` = REPLACE(REPLACE(REPLACE(REPLACE(`tag`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `tag` LIKE '%JS Universal Group%';
UPDATE `job_opps_cards` SET `title` = REPLACE(REPLACE(REPLACE(REPLACE(`title`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `title` LIKE '%JS Universal Group%';
UPDATE `job_opps_countries` SET `name` = REPLACE(REPLACE(REPLACE(REPLACE(`name`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `name` LIKE '%JS Universal Group%';
UPDATE `job_opps_settings` SET `all_label` = REPLACE(REPLACE(REPLACE(REPLACE(`all_label`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `all_label` LIKE '%JS Universal Group%';
UPDATE `job_opps_settings` SET `bg_image` = REPLACE(REPLACE(REPLACE(REPLACE(`bg_image`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `bg_image` LIKE '%JS Universal Group%';
UPDATE `job_opps_settings` SET `count_label` = REPLACE(REPLACE(REPLACE(REPLACE(`count_label`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `count_label` LIKE '%JS Universal Group%';
UPDATE `job_opps_settings` SET `empty_text` = REPLACE(REPLACE(REPLACE(REPLACE(`empty_text`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `empty_text` LIKE '%JS Universal Group%';
UPDATE `job_opps_settings` SET `heading` = REPLACE(REPLACE(REPLACE(REPLACE(`heading`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `heading` LIKE '%JS Universal Group%';
UPDATE `job_opps_settings` SET `less_label` = REPLACE(REPLACE(REPLACE(REPLACE(`less_label`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `less_label` LIKE '%JS Universal Group%';
UPDATE `job_opps_settings` SET `more_label` = REPLACE(REPLACE(REPLACE(REPLACE(`more_label`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `more_label` LIKE '%JS Universal Group%';
UPDATE `job_opps_settings` SET `subtitle` = REPLACE(REPLACE(REPLACE(REPLACE(`subtitle`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `subtitle` LIKE '%JS Universal Group%';
UPDATE `legal_pages` SET `body` = REPLACE(REPLACE(REPLACE(REPLACE(`body`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `body` LIKE '%JS Universal Group%';
UPDATE `legal_pages` SET `slug` = REPLACE(REPLACE(REPLACE(REPLACE(`slug`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `slug` LIKE '%JS Universal Group%';
UPDATE `legal_pages` SET `title` = REPLACE(REPLACE(REPLACE(REPLACE(`title`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `title` LIKE '%JS Universal Group%';
UPDATE `login_attempts` SET `ip_address` = REPLACE(REPLACE(REPLACE(REPLACE(`ip_address`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `ip_address` LIKE '%JS Universal Group%';
UPDATE `overseas_hero_settings` SET `alt_1` = REPLACE(REPLACE(REPLACE(REPLACE(`alt_1`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `alt_1` LIKE '%JS Universal Group%';
UPDATE `overseas_hero_settings` SET `alt_2` = REPLACE(REPLACE(REPLACE(REPLACE(`alt_2`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `alt_2` LIKE '%JS Universal Group%';
UPDATE `overseas_hero_settings` SET `dubai_label` = REPLACE(REPLACE(REPLACE(REPLACE(`dubai_label`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `dubai_label` LIKE '%JS Universal Group%';
UPDATE `overseas_hero_settings` SET `heading` = REPLACE(REPLACE(REPLACE(REPLACE(`heading`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `heading` LIKE '%JS Universal Group%';
UPDATE `overseas_hero_settings` SET `image_1` = REPLACE(REPLACE(REPLACE(REPLACE(`image_1`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `image_1` LIKE '%JS Universal Group%';
UPDATE `overseas_hero_settings` SET `image_2` = REPLACE(REPLACE(REPLACE(REPLACE(`image_2`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `image_2` LIKE '%JS Universal Group%';
UPDATE `overseas_hero_settings` SET `india_label` = REPLACE(REPLACE(REPLACE(REPLACE(`india_label`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `india_label` LIKE '%JS Universal Group%';
UPDATE `overseas_hero_settings` SET `paragraph` = REPLACE(REPLACE(REPLACE(REPLACE(`paragraph`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `paragraph` LIKE '%JS Universal Group%';
UPDATE `overseas_hero_settings` SET `pill` = REPLACE(REPLACE(REPLACE(REPLACE(`pill`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `pill` LIKE '%JS Universal Group%';
UPDATE `permit_points` SET `text` = REPLACE(REPLACE(REPLACE(REPLACE(`text`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `text` LIKE '%JS Universal Group%';
UPDATE `permit_settings` SET `decide_title` = REPLACE(REPLACE(REPLACE(REPLACE(`decide_title`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `decide_title` LIKE '%JS Universal Group%';
UPDATE `permit_settings` SET `footnote` = REPLACE(REPLACE(REPLACE(REPLACE(`footnote`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `footnote` LIKE '%JS Universal Group%';
UPDATE `permit_settings` SET `heading` = REPLACE(REPLACE(REPLACE(REPLACE(`heading`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `heading` LIKE '%JS Universal Group%';
UPDATE `permit_settings` SET `help_title` = REPLACE(REPLACE(REPLACE(REPLACE(`help_title`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `help_title` LIKE '%JS Universal Group%';
UPDATE `permit_settings` SET `intro` = REPLACE(REPLACE(REPLACE(REPLACE(`intro`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `intro` LIKE '%JS Universal Group%';
UPDATE `realestate_form_options` SET `label` = REPLACE(REPLACE(REPLACE(REPLACE(`label`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `label` LIKE '%JS Universal Group%';
UPDATE `realestate_form_settings` SET `again_label` = REPLACE(REPLACE(REPLACE(REPLACE(`again_label`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `again_label` LIKE '%JS Universal Group%';
UPDATE `realestate_form_settings` SET `btn_label` = REPLACE(REPLACE(REPLACE(REPLACE(`btn_label`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `btn_label` LIKE '%JS Universal Group%';
UPDATE `realestate_form_settings` SET `budget_hint` = REPLACE(REPLACE(REPLACE(REPLACE(`budget_hint`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `budget_hint` LIKE '%JS Universal Group%';
UPDATE `realestate_form_settings` SET `budget_label` = REPLACE(REPLACE(REPLACE(REPLACE(`budget_label`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `budget_label` LIKE '%JS Universal Group%';
UPDATE `realestate_form_settings` SET `consent_link_label` = REPLACE(REPLACE(REPLACE(REPLACE(`consent_link_label`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `consent_link_label` LIKE '%JS Universal Group%';
UPDATE `realestate_form_settings` SET `consent_text` = REPLACE(REPLACE(REPLACE(REPLACE(`consent_text`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `consent_text` LIKE '%JS Universal Group%';
UPDATE `realestate_form_settings` SET `email_hint` = REPLACE(REPLACE(REPLACE(REPLACE(`email_hint`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `email_hint` LIKE '%JS Universal Group%';
UPDATE `realestate_form_settings` SET `email_label` = REPLACE(REPLACE(REPLACE(REPLACE(`email_label`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `email_label` LIKE '%JS Universal Group%';
UPDATE `realestate_form_settings` SET `heading` = REPLACE(REPLACE(REPLACE(REPLACE(`heading`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `heading` LIKE '%JS Universal Group%';
UPDATE `realestate_form_settings` SET `locality_hint` = REPLACE(REPLACE(REPLACE(REPLACE(`locality_hint`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `locality_hint` LIKE '%JS Universal Group%';
UPDATE `realestate_form_settings` SET `locality_label` = REPLACE(REPLACE(REPLACE(REPLACE(`locality_label`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `locality_label` LIKE '%JS Universal Group%';
UPDATE `realestate_form_settings` SET `name_hint` = REPLACE(REPLACE(REPLACE(REPLACE(`name_hint`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `name_hint` LIKE '%JS Universal Group%';
UPDATE `realestate_form_settings` SET `name_label` = REPLACE(REPLACE(REPLACE(REPLACE(`name_label`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `name_label` LIKE '%JS Universal Group%';
UPDATE `realestate_form_settings` SET `phone_hint` = REPLACE(REPLACE(REPLACE(REPLACE(`phone_hint`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `phone_hint` LIKE '%JS Universal Group%';
UPDATE `realestate_form_settings` SET `phone_label` = REPLACE(REPLACE(REPLACE(REPLACE(`phone_label`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `phone_label` LIKE '%JS Universal Group%';
UPDATE `realestate_form_settings` SET `subtitle` = REPLACE(REPLACE(REPLACE(REPLACE(`subtitle`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `subtitle` LIKE '%JS Universal Group%';
UPDATE `realestate_form_settings` SET `success_text` = REPLACE(REPLACE(REPLACE(REPLACE(`success_text`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `success_text` LIKE '%JS Universal Group%';
UPDATE `realestate_form_settings` SET `success_title` = REPLACE(REPLACE(REPLACE(REPLACE(`success_title`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `success_title` LIKE '%JS Universal Group%';
UPDATE `realestate_form_settings` SET `type_label` = REPLACE(REPLACE(REPLACE(REPLACE(`type_label`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `type_label` LIKE '%JS Universal Group%';
UPDATE `realestate_form_types` SET `label` = REPLACE(REPLACE(REPLACE(REPLACE(`label`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `label` LIKE '%JS Universal Group%';
UPDATE `realestate_hero_settings` SET `badge_alt` = REPLACE(REPLACE(REPLACE(REPLACE(`badge_alt`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `badge_alt` LIKE '%JS Universal Group%';
UPDATE `realestate_hero_settings` SET `badge_image` = REPLACE(REPLACE(REPLACE(REPLACE(`badge_image`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `badge_image` LIKE '%JS Universal Group%';
UPDATE `realestate_hero_settings` SET `brand_name` = REPLACE(REPLACE(REPLACE(REPLACE(`brand_name`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `brand_name` LIKE '%JS Universal Group%';
UPDATE `realestate_hero_settings` SET `consult_label` = REPLACE(REPLACE(REPLACE(REPLACE(`consult_label`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `consult_label` LIKE '%JS Universal Group%';
UPDATE `realestate_hero_settings` SET `eyebrow` = REPLACE(REPLACE(REPLACE(REPLACE(`eyebrow`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `eyebrow` LIKE '%JS Universal Group%';
UPDATE `realestate_hero_settings` SET `heading` = REPLACE(REPLACE(REPLACE(REPLACE(`heading`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `heading` LIKE '%JS Universal Group%';
UPDATE `realestate_hero_settings` SET `paragraph` = REPLACE(REPLACE(REPLACE(REPLACE(`paragraph`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `paragraph` LIKE '%JS Universal Group%';
UPDATE `realestate_hero_settings` SET `photo` = REPLACE(REPLACE(REPLACE(REPLACE(`photo`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `photo` LIKE '%JS Universal Group%';
UPDATE `realestate_hero_settings` SET `photo_alt` = REPLACE(REPLACE(REPLACE(REPLACE(`photo_alt`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `photo_alt` LIKE '%JS Universal Group%';
UPDATE `realestate_hero_settings` SET `tagline` = REPLACE(REPLACE(REPLACE(REPLACE(`tagline`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `tagline` LIKE '%JS Universal Group%';
UPDATE `realestate_hero_settings` SET `wa_label` = REPLACE(REPLACE(REPLACE(REPLACE(`wa_label`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `wa_label` LIKE '%JS Universal Group%';
UPDATE `realestate_portfolio_cards` SET `alt` = REPLACE(REPLACE(REPLACE(REPLACE(`alt`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `alt` LIKE '%JS Universal Group%';
UPDATE `realestate_portfolio_cards` SET `area` = REPLACE(REPLACE(REPLACE(REPLACE(`area`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `area` LIKE '%JS Universal Group%';
UPDATE `realestate_portfolio_cards` SET `btn_label` = REPLACE(REPLACE(REPLACE(REPLACE(`btn_label`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `btn_label` LIKE '%JS Universal Group%';
UPDATE `realestate_portfolio_cards` SET `description` = REPLACE(REPLACE(REPLACE(REPLACE(`description`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `description` LIKE '%JS Universal Group%';
UPDATE `realestate_portfolio_cards` SET `image` = REPLACE(REPLACE(REPLACE(REPLACE(`image`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `image` LIKE '%JS Universal Group%';
UPDATE `realestate_portfolio_cards` SET `price` = REPLACE(REPLACE(REPLACE(REPLACE(`price`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `price` LIKE '%JS Universal Group%';
UPDATE `realestate_portfolio_cards` SET `title` = REPLACE(REPLACE(REPLACE(REPLACE(`title`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `title` LIKE '%JS Universal Group%';
UPDATE `realestate_portfolio_cards` SET `type` = REPLACE(REPLACE(REPLACE(REPLACE(`type`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `type` LIKE '%JS Universal Group%';
UPDATE `realestate_portfolio_settings` SET `all_label` = REPLACE(REPLACE(REPLACE(REPLACE(`all_label`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `all_label` LIKE '%JS Universal Group%';
UPDATE `realestate_portfolio_settings` SET `heading` = REPLACE(REPLACE(REPLACE(REPLACE(`heading`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `heading` LIKE '%JS Universal Group%';
UPDATE `realestate_portfolio_settings` SET `less_label` = REPLACE(REPLACE(REPLACE(REPLACE(`less_label`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `less_label` LIKE '%JS Universal Group%';
UPDATE `realestate_portfolio_settings` SET `more_label` = REPLACE(REPLACE(REPLACE(REPLACE(`more_label`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `more_label` LIKE '%JS Universal Group%';
UPDATE `realestate_portfolio_settings` SET `subtitle` = REPLACE(REPLACE(REPLACE(REPLACE(`subtitle`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `subtitle` LIKE '%JS Universal Group%';
UPDATE `seo_settings` SET `meta_description` = REPLACE(REPLACE(REPLACE(REPLACE(`meta_description`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `meta_description` LIKE '%JS Universal Group%';
UPDATE `seo_settings` SET `meta_title` = REPLACE(REPLACE(REPLACE(REPLACE(`meta_title`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `meta_title` LIKE '%JS Universal Group%';
UPDATE `seo_settings` SET `page_key` = REPLACE(REPLACE(REPLACE(REPLACE(`page_key`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `page_key` LIKE '%JS Universal Group%';
UPDATE `seo_settings` SET `primary_keywords` = REPLACE(REPLACE(REPLACE(REPLACE(`primary_keywords`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `primary_keywords` LIKE '%JS Universal Group%';
UPDATE `seo_settings` SET `secondary_keywords` = REPLACE(REPLACE(REPLACE(REPLACE(`secondary_keywords`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `secondary_keywords` LIKE '%JS Universal Group%';
UPDATE `support_settings` SET `bg_image` = REPLACE(REPLACE(REPLACE(REPLACE(`bg_image`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `bg_image` LIKE '%JS Universal Group%';
UPDATE `support_settings` SET `heading` = REPLACE(REPLACE(REPLACE(REPLACE(`heading`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `heading` LIKE '%JS Universal Group%';
UPDATE `support_settings` SET `less_label` = REPLACE(REPLACE(REPLACE(REPLACE(`less_label`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `less_label` LIKE '%JS Universal Group%';
UPDATE `support_settings` SET `more_label` = REPLACE(REPLACE(REPLACE(REPLACE(`more_label`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `more_label` LIKE '%JS Universal Group%';
UPDATE `support_settings` SET `notice_label` = REPLACE(REPLACE(REPLACE(REPLACE(`notice_label`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `notice_label` LIKE '%JS Universal Group%';
UPDATE `support_settings` SET `notice_text` = REPLACE(REPLACE(REPLACE(REPLACE(`notice_text`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `notice_text` LIKE '%JS Universal Group%';
UPDATE `support_settings` SET `subtitle` = REPLACE(REPLACE(REPLACE(REPLACE(`subtitle`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `subtitle` LIKE '%JS Universal Group%';
UPDATE `support_steps` SET `description` = REPLACE(REPLACE(REPLACE(REPLACE(`description`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `description` LIKE '%JS Universal Group%';
UPDATE `support_steps` SET `icon` = REPLACE(REPLACE(REPLACE(REPLACE(`icon`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `icon` LIKE '%JS Universal Group%';
UPDATE `support_steps` SET `title` = REPLACE(REPLACE(REPLACE(REPLACE(`title`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `title` LIKE '%JS Universal Group%';
UPDATE `target_destinations` SET `country` = REPLACE(REPLACE(REPLACE(REPLACE(`country`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `country` LIKE '%JS Universal Group%';
UPDATE `target_destinations` SET `roles` = REPLACE(REPLACE(REPLACE(REPLACE(`roles`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `roles` LIKE '%JS Universal Group%';
UPDATE `target_destinations_settings` SET `heading` = REPLACE(REPLACE(REPLACE(REPLACE(`heading`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `heading` LIKE '%JS Universal Group%';
UPDATE `target_destinations_settings` SET `less_label` = REPLACE(REPLACE(REPLACE(REPLACE(`less_label`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `less_label` LIKE '%JS Universal Group%';
UPDATE `target_destinations_settings` SET `link_label` = REPLACE(REPLACE(REPLACE(REPLACE(`link_label`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `link_label` LIKE '%JS Universal Group%';
UPDATE `target_destinations_settings` SET `link_page_key` = REPLACE(REPLACE(REPLACE(REPLACE(`link_page_key`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `link_page_key` LIKE '%JS Universal Group%';
UPDATE `target_destinations_settings` SET `link_url` = REPLACE(REPLACE(REPLACE(REPLACE(`link_url`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `link_url` LIKE '%JS Universal Group%';
UPDATE `target_destinations_settings` SET `more_label` = REPLACE(REPLACE(REPLACE(REPLACE(`more_label`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `more_label` LIKE '%JS Universal Group%';
UPDATE `target_destinations_settings` SET `paragraph` = REPLACE(REPLACE(REPLACE(REPLACE(`paragraph`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `paragraph` LIKE '%JS Universal Group%';
UPDATE `user_permissions` SET `page_key` = REPLACE(REPLACE(REPLACE(REPLACE(`page_key`,'JS Universal Groups','JS Universal Group'),'JS Universal Group of','@@LEGAL@@'),'JS Universal Group','JS Universal Groups'),'@@LEGAL@@','JS Universal Group of') WHERE `page_key` LIKE '%JS Universal Group%';
