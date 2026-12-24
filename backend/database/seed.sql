-- Seed: admin user  (username: admin; the starting password is shared privately, change it after first login)
-- Password is stored as a bcrypt hash created with PHP password_hash().
-- The email is a TEMPORARY placeholder. Change it once the real admin email is known:
--   UPDATE admins SET email = 'real@email.com' WHERE username = 'admin';

USE js_groups_db;

INSERT INTO admins (full_name, username, email, password_hash, role, status)
VALUES ('Administrator', 'admin', 'admin@placeholder.local', '$2y$10$GvrAZcCD12/8ptt6P0ZMUOO7K8xeNIfN.Co7D5ez2VemwBtnQFn9K', 'Super Admin', 'active')
ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash), role = VALUES(role);

-- SAMPLE enquiries (fake data for testing the bell, search and the Enquiries page; delete them any time:
--   DELETE FROM enquiries WHERE email LIKE '%@example.com';)
INSERT INTO enquiries (name, email, phone, division, message, status, email_status, created_at)
SELECT * FROM (
    SELECT 'Sample Person One'   AS name, 'sample1@example.com' AS email, '+971500000001' AS phone, 'European Overseas Jobs & Work Permit' AS division, 'Sample enquiry: interested in European job opportunities.' AS message, 'unread' AS status, 'sent' AS email_status, NOW() - INTERVAL 5 MINUTE AS created_at
    UNION ALL SELECT 'Sample Person Two',   'sample2@example.com', '+919800000002', 'European Overseas Jobs & Work Permit', 'Sample enquiry: looking for residential plots in Coimbatore.', 'unread', 'sent', NOW() - INTERVAL 2 HOUR
    UNION ALL SELECT 'Sample Person Three', 'sample3@example.com', '+971500000003', 'European Overseas Jobs & Work Permit', 'Sample enquiry: need advisory for a Dubai villa purchase.', 'unread', 'sent', NOW() - INTERVAL 1 DAY
    UNION ALL SELECT 'Sample Person Four',  'sample4@example.com', '+919800000004', 'European Overseas Jobs & Work Permit', 'Sample enquiry: question about visa and placement support.', 'read', 'sent', NOW() - INTERVAL 3 DAY
) AS samples
WHERE NOT EXISTS (SELECT 1 FROM enquiries);

-- Brand & Credit defaults (edit later in Admin > Access Control > Brand & Credit)
INSERT INTO brand_settings (id, website_name, slogan, credit_enabled, credit_company, credit_link)
VALUES (1, 'JS Universal Groups', 'Companies LLC · Dubai & India', 0, 'Vetri IT Systems', 'https://vetriitsystems.com/')
ON DUPLICATE KEY UPDATE id = id;

-- Email Settings defaults (disabled until configured). Test recipient is for sending the test email.
INSERT INTO email_settings (id, enabled, provider, smtp_host, smtp_port, encryption, from_name, test_recipient)
VALUES (1, 0, 'gmail', 'smtp.gmail.com', 587, 'tls', 'JS Universal Groups', 'prettythingsbyb.2023@gmail.com')
ON DUPLICATE KEY UPDATE id = id;

-- Header starting content (taken from the design screenshot; the client edits it in Admin > Pages > Header)
INSERT INTO header_settings (id, show_strip, strip_text, strip_email, dubai_label, dubai_desk_name, dubai_number, india_label, india_desk_name, india_number, button_enabled, button_label, desk_menu_title, whatsapp_message)
VALUES (1, 1, 'Europe, UAE & India Operations', 'jsuniversalgroupofcompaniesllc@gmail.com', 'Dubai', 'Dubai WhatsApp Desk', '+971 54 206 8668', 'India', 'India WhatsApp Desk', '+91 63856 07316', 1, 'WhatsApp Desk', 'Choose a desk', 'Hello, I would like to know more about your services.')
ON DUPLICATE KEY UPDATE id = id;

INSERT INTO header_links (page_key, label, visible, sort_order) VALUES
 ('home', 'Home', 1, 1), ('overseas_jobs', 'Overseas Jobs', 1, 2), ('real_estate', 'Real Estate', 1, 3), ('about', 'About', 1, 4), ('contact', 'Contact', 1, 5)
ON DUPLICATE KEY UPDATE page_key = page_key;

-- Footer starting content (from the design screenshot; edited in Admin > Pages > Footer)

INSERT INTO footer_settings (id, description, quick_links_title, destinations_title, offices_title, first_office_text, second_office_text, hours_text, copyright_text)
VALUES (1, 'Universal Innovation For Your Future. Operating across Dubai & India to support European work permit pathways, real estate advisory (Renita Realtors), and public service (JS Universal Groups of Charitable Trust).', 'Quick Links', 'European Destinations', 'Offices & Support Hours', 'Dubai Office (WhatsApp & Call)', 'India Desk (WhatsApp Support)', 'Mon – Sat: 9:30 AM – 7:00 PM (IST / GST)', '© {year} JS Universal Group of Companies LLC. All rights reserved.')
ON DUPLICATE KEY UPDATE id = id;
-- Run once on a fresh database (footer_items has no unique key):
INSERT INTO footer_items (kind, label, tone, target_type, page_key, url, visible, sort_order) VALUES
 ('badge','ISO Verified','gold',NULL,NULL,NULL,1,1),
 ('badge','Govt. Reg Trust','gold',NULL,NULL,NULL,1,2),
 ('badge','Europe, UAE & India','blue',NULL,NULL,NULL,1,3),
 ('quick','Home',NULL,'page','home',NULL,1,1),
 ('quick','Job Opportunities',NULL,'page','overseas_jobs',NULL,1,2),
 ('quick','Renita Realtors',NULL,'page','real_estate',NULL,1,3),
 ('quick','About Us',NULL,'page','about',NULL,1,4),
 ('quick','Contact Us',NULL,'page','contact',NULL,1,5),
 ('destination','Poland',NULL,NULL,NULL,NULL,1,1),
 ('destination','Romania',NULL,NULL,NULL,NULL,1,2),
 ('destination','Norway',NULL,NULL,NULL,NULL,1,3),
 ('destination','Netherlands',NULL,NULL,NULL,NULL,1,4),
 ('destination','Czech Republic',NULL,NULL,NULL,NULL,1,5),
 ('destination','Bulgaria',NULL,NULL,NULL,NULL,1,6),
 ('destination','Albania',NULL,NULL,NULL,NULL,1,7),
 ('destination','Serbia',NULL,NULL,NULL,NULL,1,8),
 ('destination','Germany',NULL,NULL,NULL,NULL,1,9),
 ('destination','Malta',NULL,NULL,NULL,NULL,1,10),
 ('destination','Croatia',NULL,NULL,NULL,NULL,1,11),
 ('destination','Portugal',NULL,NULL,NULL,NULL,1,12),
 ('legal','Privacy Policy',NULL,'page','privacy_policy',NULL,1,1),
 ('legal','Terms of Service',NULL,'page','terms_of_service',NULL,1,2),
 ('legal','Disclaimer',NULL,'page','disclaimer',NULL,1,3);

-- Hero starting content (from the design screenshot; edited in Admin > Pages > Home > Hero)
INSERT INTO hero_settings (id, pill_text, side_text, headline, paragraph, btn1_enabled, btn1_label, btn1_type, btn1_page_key, btn2_enabled, btn2_label, btn2_type, btn2_page_key)
VALUES (1, 'Trust · Experience · Professional Support', 'Serving Europe, UAE & India.', 'European Career Pathways, Global Real Estate & Charitable Trust', 'JS Universal Group of Companies LLC brings together European career pathways, charitable initiatives and real estate advisory services, connecting opportunities across Europe, UAE and India with trusted guidance and professional support.', 1, 'Explore European Jobs', 'page', 'overseas_jobs', 1, 'View Renita Realtors', 'page', 'real_estate')
ON DUPLICATE KEY UPDATE id = id;
-- Run once on a fresh database (hero_slides has no unique key); the image file is in backend/media/hero/:
DELETE FROM hero_slides;
INSERT INTO hero_slides (image, alt, number, title, text, sort_order) VALUES ('media/hero/european-skyline.png', 'European city skyline at golden hour', '8+', 'European Destinations', 'End-to-end documentation & joining guidance', 1);

-- Divisions starting content (from the design screenshots; edited in Admin > Pages > Home > Divisions)
INSERT INTO divisions_settings (id, heading, paragraph, bg_image) VALUES (1, 'Three Specialized Divisions Under One Trusted Group', 'Whether you are pursuing skilled employment in Europe or investing in Dubai and India real estate, our dedicated teams guide every step.', 'media/divisions/section-background.webp')
ON DUPLICATE KEY UPDATE id = id;
-- Run once on a fresh database (division_cards has no unique key); images are in backend/media/divisions/:
DELETE FROM division_cards;
INSERT INTO division_cards (image, alt, label, title, description, btn_label, btn_type, btn_page_key, side_text, visible, sort_order) VALUES
 ('media/divisions/european-logistics.png', 'European logistics warehouse with delivery trucks', 'JS Universal Immigration & Careers', 'European Job Opportunities & Work Permits', 'Work permit assistance, documentation verification, and employer-aligned placement across Poland, Romania, Norway, Netherlands, Czech Republic, Bulgaria, Albania, and Serbia.', 'Browse Job Sectors', 'page', 'overseas_jobs', '8 Key Sectors', 1, 1),
 ('media/divisions/charitable-trust.jpg', 'A hand giving a red heart to another hand', 'JS Universal Groups · Social Initiative', 'Charitable Trust', 'Supporting meaningful community initiatives through charitable activities and social welfare efforts, with a focus on making a positive difference in people''s lives.', 'Explore Charitable Trust', 'page', 'charitable_trust', 'Europe · UAE · India', 1, 2),
 ('media/divisions/dubai-villas.png', 'Dubai villa community with the city skyline', 'Renita Realtors · A Venture of JS Universal Groups', 'Property, Land & International Real Estate Consultants', 'Curated residential villas, commercial spaces, and high-growth land investments across Dubai, UAE and India—backed by transparent title due diligence.', 'Explore Properties', 'page', 'real_estate', 'Europe · UAE · India', 1, 3);

-- Target European Destinations starting content (from the design screenshot; edited in Admin > Pages > Home > Destinations)
INSERT INTO target_destinations_settings (id, heading, paragraph, link_enabled, link_label, link_type, link_page_key, initial_count, more_label, less_label)
VALUES (1, 'Target European Destinations', 'We assist qualified candidates with documentation and work-permit applications across key European markets.', 1, 'View All Country Details', 'page', 'overseas_jobs', 8, 'Show more', 'Show less')
ON DUPLICATE KEY UPDATE id = id;
-- Run once on a fresh database (target_destinations has no unique key):
DELETE FROM target_destinations;
INSERT INTO target_destinations (country, roles, visible, sort_order) VALUES
 ('Poland','Logistics, Manufacturing & Drivers',1,1),
 ('Romania','Construction, Warehousing & Hospitality',1,2),
 ('Norway','Technical Experts, Chefs & Nursing',1,3),
 ('Netherlands','Warehouse Staff, Drivers & Technical',1,4),
 ('Czech Republic','Production, Manufacturing & Technicians',1,5),
 ('Bulgaria','Hospitality, General Workers & Cooks',1,6),
 ('Albania','Hotel Staff, Chefs & General Labor',1,7),
 ('Serbia','Drivers, Production & Technical Roles',1,8);

-- In-Demand Job Categories starting content (from the design screenshot; edited in Admin > Pages > Home > Job Categories)
INSERT INTO job_categories_settings (id, heading, paragraph, btn_enabled, btn_label, btn_type, btn_page_key, bg_image, initial_count, more_label, less_label)
VALUES (1, 'In-Demand Job Categories', 'Full documentation, application filing, and onboarding support from our Dubai and India offices.', 1, 'See All Open Categories', 'page', 'overseas_jobs', 'media/jobs/section-background.webp', 8, 'Show more', 'Show less')
ON DUPLICATE KEY UPDATE id = id;
DELETE FROM job_categories;
INSERT INTO job_categories (icon, title, description, visible, sort_order) VALUES
 ('truck','Drivers','Heavy truck, commercial delivery, and fleet transport operators.',1,1),
 ('warehouse','Godown & Warehouse Staff','Inventory handlers, packers, sorters, and forklift operators.',1,2),
 ('chef','Chefs & Cooks','Executive chefs, line cooks, and specialty kitchen staff.',1,3),
 ('technical','Technical Experts','Electricians, welders, HVAC technicians, and mechanics.',1,4),
 ('wrench','General Workers','Site assistants, facility maintenance, and operational helpers.',1,5),
 ('nurse','Nurses','Registered nurses and clinical care professionals.',1,6),
 ('hotel','Hotel & Hospitality Staff','Front-desk associates, housekeeping, and F&B service teams.',1,7),
 ('factory','Manufacturing & Production','Assembly line operators, quality control, and plant staff.',1,8);

-- Contact Banner starting content (from the design screenshot; edited in Admin > Pages > Home > Contact Banner)
INSERT INTO contact_banner_settings (id, heading, highlight, paragraph, dubai_enabled, dubai_label, india_enabled, india_label, form_enabled, form_label, form_type, form_page_key)
VALUES (1, 'Start Your European Career or Property Journey Today', 'or Property Journey', 'Connect directly with our Dubai or India consultation desks on WhatsApp, or submit an enquiry for a tailored callback.', 1, 'WhatsApp Dubai', 1, 'WhatsApp India', 1, 'Open Enquiry Form', 'page', 'contact')
ON DUPLICATE KEY UPDATE id = id;

-- Overseas Jobs hero starting content (from the design screenshot; edited in Admin > Pages > Overseas Jobs > Hero)
INSERT INTO overseas_hero_settings (id, pill, heading, paragraph, dubai_enabled, dubai_label, india_enabled, india_label, image_1, alt_1, image_2, alt_2)
VALUES (1, 'European Career & Work Permit Support', 'Build Your Career Across Europe with Trusted Guidance', 'From initial eligibility checks and document preparation to visa filing and job joining, our Dubai and India desks support candidates pursuing opportunities across 8+ European nations.', 1, 'Apply via WhatsApp (Dubai)', 1, 'Apply via WhatsApp (India)', 'media/overseas/photo-1.jpg', 'A smiling professional carrying a box of belongings in a modern office', 'media/overseas/photo-2.jpg', 'A smiling worker in a safety helmet holding a passport in front of European landmarks')
ON DUPLICATE KEY UPDATE id = id;

-- Available Job Opportunities starting content (from the design screenshots; edited in Admin > Pages > Overseas Jobs > Job Opportunities).
-- Run once on a fresh database (the card tables have no unique keys):
INSERT INTO job_opps_settings (id, heading, subtitle, count_label, all_label, empty_text, bg_image, initial_count, more_label, less_label)
VALUES (1, 'Available Job Opportunities', 'Filter by European destination to view active candidate categories.', 'Showing {count} categories', 'All Countries', 'No categories for this country yet.', 'media/overseas/opportunities-background.webp', 8, 'Show more', 'Show less')
ON DUPLICATE KEY UPDATE id = id;
DELETE FROM job_opps_card_countries; DELETE FROM job_opps_cards; DELETE FROM job_opps_countries;
INSERT INTO job_opps_countries (id, name, visible, sort_order) VALUES
 (1,'Poland',1,1),
 (2,'Romania',1,2),
 (3,'Norway',1,3),
 (4,'Netherlands',1,4),
 (5,'Czech Republic',1,5),
 (6,'Bulgaria',1,6),
 (7,'Albania',1,7),
 (8,'Serbia',1,8);
INSERT INTO job_opps_cards (id, icon, tag, title, description, btn_label, visible, sort_order) VALUES
 (1,'truck','Logistics','Drivers','Heavy vehicle, trailer, and commercial delivery drivers with valid international or convertible licenses.','Enquire for Drivers',1,1),
 (2,'warehouse','Supply Chain','Godown & Warehouse Staff','Order pickers, inventory sorters, dispatch coordinators, and certified forklift operators.','Enquire for Warehouse',1,2),
 (3,'chef','Culinary','Chefs & Cooks','Sous chefs, specialty cuisine cooks, pastry bakers, and commercial kitchen assistants.','Enquire for Chefs',1,3),
 (4,'technical','Skilled Trade','Technical Experts','Industrial electricians, MIG/TIG welders, CNC machinists, HVAC, and maintenance engineers.','Enquire for Technical',1,4),
 (5,'wrench','Operations','General Workers','Facility support, construction helpers, agricultural staff, and general site operations.','Enquire for General',1,5),
 (6,'nurse','Healthcare','Nurses','Registered nurses, eldercare specialists, and clinical support staff with credential guidance.','Enquire for Nurses',1,6),
 (7,'hotel','Hospitality','Hotel & Hospitality Staff','Front desk, housekeeping supervisors, banquet servers, and resort guest relations.','Enquire for Hospitality',1,7),
 (8,'factory','Industrial','Manufacturing & Production','Automotive assembly, food processing, packaging line operators, and quality inspectors.','Enquire for Production',1,8);
INSERT INTO job_opps_card_countries (card_id, country_id, position) VALUES
 (1,1,1),
 (1,2,2),
 (1,4,3),
 (1,8,4),
 (2,1,1),
 (2,2,2),
 (2,4,3),
 (2,5,4),
 (3,3,1),
 (3,6,2),
 (3,7,3),
 (3,2,4),
 (4,3,1),
 (4,4,2),
 (4,5,3),
 (4,8,4),
 (5,2,1),
 (5,6,2),
 (5,7,3),
 (5,1,4),
 (6,3,1),
 (6,4,2),
 (6,1,3),
 (7,6,1),
 (7,7,2),
 (7,2,3),
 (7,3,4),
 (8,1,1),
 (8,5,2),
 (8,8,3),
 (8,2,4);

-- Overseas Jobs "How We Support You" (from the approved design)
INSERT INTO support_settings (id, heading, subtitle, bg_image, initial_count, more_label, less_label, notice_enabled, notice_label, notice_text)
VALUES (1, 'From Application to Joining: How We Support You', 'We stand beside our candidates throughout every stage of the European work-permit and onboarding process.', 'media/overseas/support-background.webp', 4, 'Show more', 'Show less', 1, 'Important Notice:', 'Job and work permit availability depends on employer requirements, candidate qualifications, destination country regulations, and applicable immigration rules. Visa or job approval is not guaranteed.')
ON DUPLICATE KEY UPDATE id = id;
DELETE FROM support_steps;
INSERT INTO support_steps (icon, title, description, visible, sort_order) VALUES
 ('checklist','Profile & Country Matching','We evaluate your trade experience, licenses, and qualifications against current European country requirements.',1,1),
 ('folder','Documentation & Attestation','Structured checklist for passport validity, experience certificates, translations, and embassy-ready dossiers.',1,2),
 ('clipboard','Work Permit & Visa Filing','Guided submission of work permit and national visa applications with interview readiness coaching.',1,3),
 ('takeoff','Pre-Departure & Joining','Travel coordination, accommodation briefing, and onboarding check-ins as you join your European workplace.',1,4);

-- Real Estate hero (from the approved design; edited in Admin > Pages > Real Estate > Hero)
INSERT INTO realestate_hero_settings (id, eyebrow, brand_name, tagline, badge_enabled, badge_image, badge_alt, heading, paragraph, consult_enabled, consult_label, wa_enabled, wa_label, photo, photo_alt)
VALUES (1, 'A Venture of JS Universal Groups', 'Renita Realtors', 'Property • Land • Investment', 1, 'media/realestate/renita-logo.webp', 'Renita Realtors logo', 'Prime Properties & Land Investments in Coimbatore', 'Whether you are acquiring a modern villa in Saravanampatti, securing DTCP-approved residential plots on Pollachi Road, or investing in commercial land along Avinashi Road, Renita Realtors delivers transparent advisory in Coimbatore from site visit to registration.', 1, 'Request Property Consultation', 1, 'WhatsApp Property Desk', 'media/realestate/hero-photo.jpg', 'Villa community with palm-lined streets and a city skyline')
ON DUPLICATE KEY UPDATE id = id;

-- Real Estate consultation form (from the approved design; edited in Admin > Pages > Real Estate > Consultation Form)
INSERT INTO realestate_form_settings (id, heading, subtitle, name_label, name_hint, phone_label, phone_hint, type_label, email_label, email_hint, btn_label, success_title, success_text, again_label)
VALUES (1, 'Request a Coimbatore Property Consultation', 'Share your preferred Coimbatore locality and budget with our Renita Realtors team.', 'Full Name', 'Your full name', 'WhatsApp / Phone Number', '+91 or +971 number', 'Preferred Coimbatore Property Type', 'Email Address', 'you@example.com', 'Send Property Enquiry', 'Thank you!', 'Your property enquiry has been received. Thank you for your interest in Renita Realtors.', 'Submit another enquiry')
ON DUPLICATE KEY UPDATE id = id;
DELETE FROM realestate_form_types;
INSERT INTO realestate_form_types (label, visible, sort_order) VALUES ('Residential Villas', 1, 1), ('Approved Plots', 1, 2), ('Commercial & Land', 1, 3);

-- About hero (from the approved design; edited in Admin > Pages > About > Hero)
INSERT INTO about_hero_settings (id, pill, heading, paragraph, photo, photo_alt)
VALUES (1, 'Universal Innovation for Your Future', 'Rooted in Trust, Experience & Professional Support', 'Operating seamlessly between Dubai, UAE and India, JS Universal Group of Companies LLC unites international career mobility, Renita Realtors property advisory, and community service through the JS Universal Groups of Charitable Trust.', 'media/about/hero-photo.jpg', 'Two advisors reviewing documents in a Dubai office')
ON DUPLICATE KEY UPDATE id = id;

-- About desk cards (from the approved design; edited in Admin > Pages > About > Desks)
INSERT INTO about_desks_settings (id, initial_count, more_label, less_label) VALUES (1, 4, 'Show more', 'Show less') ON DUPLICATE KEY UPDATE id = id;
DELETE FROM about_desks;
INSERT INTO about_desks (label, title, description, desk, visible, sort_order) VALUES
 ('United Arab Emirates','Dubai Operations Desk','Coordinating international employer partnerships, European placement logistics, and Dubai real estate investment advisory.','dubai',1,1),
 ('India','India Operations & Trust Desk','Supporting candidate onboarding, document verification, India land & property sales, and Charitable Trust public service programs.','india',1,2);

-- About ecosystem (from the approved design; edited in Admin > Pages > About > Ecosystem)
INSERT INTO about_eco_settings (id, heading, initial_count, more_label, less_label) VALUES (1, 'The JS Universal Ecosystem', 6, 'Show more', 'Show less') ON DUPLICATE KEY UPDATE id = id;
DELETE FROM about_eco_cards;
INSERT INTO about_eco_cards (icon, title, description, visible, sort_order) VALUES
 ('briefcase','Overseas Career Support','We have supported numerous successful candidates now working across Europe. Our advisors provide honest eligibility assessments, accurate documentation, and step-by-step guidance from application to joining.',1,1),
 ('building','Renita Realtors','A dedicated venture of JS Universal Groups specializing in Property, Land, and Investment across Coimbatore—serving families, NRIs, and institutional buyers with verified listings.',1,2),
 ('handheart','Charitable Trust','JS Universal Groups of Charitable Trust is a government-registered public-service initiative committed to helping communities, supporting education, and building a better tomorrow together.',1,3);

-- Real Estate featured portfolio (from the approved design; edited in Admin > Pages > Real Estate > Portfolio)
INSERT INTO realestate_portfolio_settings (id, heading, subtitle, all_label, initial_count, more_label, less_label) VALUES (1, 'Featured Coimbatore Portfolio', 'Verified residential villas, DTCP/RERA-approved plots, and commercial land across Coimbatore curated by Renita Realtors.', 'All Coimbatore', 6, 'Show more', 'Show less') ON DUPLICATE KEY UPDATE id = id;
DELETE FROM realestate_portfolio_cards;
INSERT INTO realestate_portfolio_cards (image, alt, area, type, title, description, price, btn_label, visible, sort_order) VALUES
 ('media/realestate/portfolio-villas.webp','Aerial view of gated villa community in Saravanampatti','Coimbatore','Residential Villas','Saravanampatti & Kalapatti Villas','3 & 4-BHK gated community villas near IT parks with landscaped avenues, clubhouse access, and clear title deeds.','From INR 85L','Schedule Visit',1,1),
 ('media/realestate/portfolio-plots.webp','Aerial view of approved residential plots near Pollachi Road','Coimbatore','Approved Plots','Pollachi Road & Neelambur Plots','DTCP/RERA-compliant gated residential plots with blacktop roads, drainage, and immediate registration.','From INR 18L','Request Brochure',1,2),
 ('media/realestate/portfolio-commercial.webp','Aerial view of commercial land on Avinashi Road','Coimbatore','Commercial & Land','Avinashi Road Commercial & Land','Main-road commercial plots, retail spaces, and industrial land parcels in Coimbatore''s highest-growth corridor.','From INR 1.2Cr','Request Site Plan',1,3);

-- Contact hero (from the approved design; edited in Admin > Pages > Contact > Hero). The photo is added from admin when the original arrives.
INSERT INTO contact_hero_settings (id, pill, heading, paragraph, photo, photo_alt, overlay_enabled, overlay_strength) VALUES
 (1, 'Dubai & India Consultation Desks', 'Connect with JS Universal Group of Companies LLC', 'Reach our career advisors or Renita Realtors property specialists directly via WhatsApp, email, or the enquiry form below.', 'media/contact/hero-photo.webp', 'Scrabble letters spelling CONTACT on a wooden table', 0, 45)
 ON DUPLICATE KEY UPDATE id = id;

-- Contact "Send an Enquiry" area (from the approved design; edited in Admin > Pages > Contact > Enquiry)
INSERT INTO contact_inquiry_settings (id, dubai_title, dubai_icon, dubai_text, dubai_btn, india_title, india_icon, india_text, india_btn, email_label, heading, subtitle, name_label, name_hint, phone_label, phone_hint, email_field_label, email_hint, division_label, message_label, message_hint, btn_label, success_title, success_text, again_label) VALUES
 (1, 'Dubai WhatsApp Desk', 'phone', 'For European work permits, employer coordination, and Dubai real estate enquiries.', 'Message Dubai Desk',
  'India WhatsApp Desk', 'chat', 'For candidate documentation, India property & land visits, and Charitable Trust enquiries.', 'Message India Desk',
  'Official Email', 'Send an Enquiry', 'Select the division you need assistance with and share your requirements with our team.',
  'Full Name', 'Enter your full name', 'Phone / WhatsApp', '+971 or +91 number', 'Email Address', 'you@example.com', 'Division',
  'Message / Requirements', 'Share your preferred European country & job role, or your property investment requirements...', 'Submit Enquiry',
  'Thank you. Your enquiry has been received.', 'Our team has received your details. Thank you for reaching out.', 'Submit another enquiry')
 ON DUPLICATE KEY UPDATE id = id;
DELETE FROM contact_divisions;
INSERT INTO contact_divisions (label, visible, sort_order) VALUES
 ('European Overseas Jobs & Work Permits',1,1),
 ('Charitable trust',1,2),
 ('Property, land and international real estate consultants',1,3);

UPDATE contact_inquiry_settings SET bg_image = 'media/contact/inquiry-background.webp' WHERE id = 1;


UPDATE brand_settings SET admin_logo = 'media/brand/logo.png', header_logo = 'media/brand/logo.png', footer_logo = 'media/brand/logo.png';
UPDATE brand_settings SET favicon = 'media/brand/favicon.png' WHERE favicon IS NULL;

-- Floating icons (edited in Admin > Pages > Floating Icons)
DELETE FROM floating_icons;
INSERT INTO floating_icons (icon_type, label, desk, message, visible, sort_order) VALUES
 ('whatsapp', 'Chat on WhatsApp', 'dubai', NULL, 1, 1),
 ('call', 'Call us', 'dubai', NULL, 0, 2),
 ('email', 'Email us', 'dubai', NULL, 1, 3);

-- Legal pages (edited in Admin > Pages > Legal Pages). Placeholder text until the client sends the real wording.
INSERT INTO legal_pages (slug, title, updated_on, body, visible, sort_order) VALUES
 ('privacy-policy', 'Privacy Policy', NULL, 'This page will be updated soon.', 1, 1),
 ('terms-of-service', 'Terms of Service', NULL, 'This page will be updated soon.', 1, 2),
 ('disclaimer', 'Disclaimer', NULL, 'This page will be updated soon.', 1, 3)
ON DUPLICATE KEY UPDATE slug = slug;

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

-- Content for the new Real Estate form fields (from JS_Universal_Real_Estate_SEO_Content.docx; budget ranges are suggestions).
UPDATE realestate_form_settings SET
  locality_label = 'Preferred Locality', locality_hint = 'Select a locality',
  budget_label = 'Budget Range', budget_hint = 'Select your budget',
  consent_enabled = 1,
  consent_text = 'I agree that Renita Realtors may contact me on WhatsApp, phone or email about my enquiry.',
  consent_link_label = 'Privacy Policy'
WHERE id = 1;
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

-- About page extra sections (from JS_Universal_About_Page_SEO_Content.docx)
INSERT INTO about_sections (section_key, data) VALUES ('overview', '{"visible": true, "heading": "One Group, Three Areas of Focus", "paragraphs": ["JS Universal Group of Companies LLC brings together three distinct areas of work: international career mobility, property advisory through Renita Realtors, and community service through its charitable trust. Each division focuses on its own area while operating under the JS Universal Groups identity.", "With operations between Dubai and India, we aim to make it easier for individuals and businesses to connect with the right team for their requirements."], "profile_title": "Company profile", "rows": [{"label": "Company name", "value": "JS Universal Group of Companies LLC", "visible": true}, {"label": "Offices", "value": "Dubai (UAE) and India", "visible": true}, {"label": "Regions served", "value": "Europe, UAE and India", "visible": true}, {"label": "Business areas", "value": "International career mobility, property advisory through Renita Realtors, and charitable initiatives", "visible": true}, {"label": "Brand line", "value": "Universal Innovation for Your Future", "visible": true}]}') ON DUPLICATE KEY UPDATE section_key = section_key;
INSERT INTO about_sections (section_key, data) VALUES ('stand', '{"visible": true, "heading": "Trust, Experience and Professional Support", "tiles": [{"icon": "handshake", "title": "Trust", "description": "We believe in clear communication, transparent information and setting realistic expectations.", "visible": true}, {"icon": "briefcase", "title": "Experience", "description": "Our divisions focus on their respective fields, helping enquiries reach the right team.", "visible": true}, {"icon": "users", "title": "Professional Support", "description": "We provide accessible communication through our Dubai and India operations desks.", "visible": true}]}') ON DUPLICATE KEY UPDATE section_key = section_key;
INSERT INTO about_sections (section_key, data) VALUES ('trust', '{"visible": true, "heading": "Our Charitable Trust and Community Development", "paragraph": "Community service is an important part of the JS Universal Groups''s work. Through the JS Universal Groups Charitable Trust, we aim to support community development and contribute to initiatives that improve the well-being of people and communities.", "activities_heading": "Our Charitable Activities", "activities": [], "btn_label": "", "btn_page": "charitable_trust", "image": "", "image_alt": ""}') ON DUPLICATE KEY UPDATE section_key = section_key;
INSERT INTO about_sections (section_key, data) VALUES ('connect', '{"visible": true, "heading": "Let''s Connect You With the Right Team", "paragraph": "Whether you''re exploring career opportunities abroad, seeking property advice or learning about our charitable initiatives, our Dubai and India teams are here to guide your enquiry.", "dubai_enabled": true, "dubai_label": "WhatsApp Dubai", "india_enabled": true, "india_label": "WhatsApp India", "contact_enabled": true, "contact_label": "Contact Us"}') ON DUPLICATE KEY UPDATE section_key = section_key;
INSERT INTO about_sections (section_key, data) VALUES ('desks', '{"heading": "Connected Across Dubai and India"}') ON DUPLICATE KEY UPDATE section_key = section_key;
UPDATE about_eco_cards SET btn_label = 'Explore Overseas Jobs', btn_page_key = 'overseas_jobs' WHERE title = 'Overseas Career Support';
UPDATE about_eco_cards SET btn_label = 'Explore Real Estate', btn_page_key = 'real_estate' WHERE title = 'Renita Realtors';

-- Charitable Trust buttons now open the contact form with "Charitable Trust Enquiry" preselected,
-- until the Charitable Trust page is built. (Replaces the earlier hide-charitable-trust-buttons.sql.)
UPDATE division_cards SET btn_label = 'Enquire About Charitable Trust', btn_type = 'custom', btn_url = '/contact?division=Charitable%20Trust%20Enquiry' WHERE btn_page_key = 'charitable_trust';
UPDATE about_sections SET data = JSON_SET(data, '$.btn_label', 'Enquire About Charitable Trust', '$.btn_url', '/contact?division=Charitable%20Trust%20Enquiry') WHERE section_key = 'trust';

-- Charitable Trust card button on the About ecosystem
UPDATE about_eco_cards SET btn_label = 'Enquire About Charitable Trust', btn_url = '/contact?division=Charitable%20Trust%20Enquiry' WHERE title LIKE 'Charitable Trust%';

-- Charitable Trust popup
INSERT IGNORE INTO charity_popup (section_key, data) VALUES ('banner', '{"heading": "Making a Difference, Changing Lives", "text": "JS Universal Charitable Trust extends the stewardship of JS Universal Groups to underserved communities through education, healthcare, career readiness, and essential welfare.", "button_label": "Support Our Cause", "image": "media/charity/banner.webp", "image_alt": "Volunteers handing books to smiling children"}');
INSERT IGNORE INTO charity_popup (section_key, data) VALUES ('about', '{"visible": true, "heading": "About Our Trust", "paragraph": "Founded as the social impact foundation of JS Universal Groups, our trust channels corporate responsibility into direct, measurable community programs built on accountability and dignity.", "vision_title": "Our Vision", "vision_text": "To build self-reliant communities where every individual has fair access to learning, quality care, and dignified livelihoods.", "mission_title": "Our Mission", "mission_text": "To deliver transparent grassroots support through targeted scholarships, medical camps, vocational training, and timely community relief."}');
INSERT IGNORE INTO charity_popup (section_key, data) VALUES ('initiatives', '{"visible": true, "heading": "Our Key Initiatives", "subheading": "Four focused pillars guiding every contribution.", "initial_count": 4, "more_label": "Show more", "less_label": "Show less", "cards": [{"title": "Education Support", "description": "Tuition scholarships, school kits, and digital learning access for deserving students.", "image": "media/charity/education.png", "image_alt": "A teacher reading with children in a classroom", "visible": true}, {"title": "Healthcare Assistance", "description": "Preventive medical camps, essential diagnostics, and treatment aid for families in need.", "image": "media/charity/healthcare.png", "image_alt": "A nurse checking a woman''s blood pressure at a health camp", "visible": true}, {"title": "Career Empowerment", "description": "Providing career guidance, skill development, and employment opportunities to help individuals build a better future.", "image": "media/charity/career.webp", "image_alt": "A young professional holding a laptop", "visible": true}, {"title": "Community Welfare", "description": "Supporting underprivileged communities through social initiatives that promote well-being and improve quality of life.", "image": "media/charity/community.webp", "image_alt": "Volunteers giving blankets and food to elderly people", "visible": true}]}');
INSERT IGNORE INTO charity_popup (section_key, data) VALUES ('donation', '{"visible": true, "heading": "Donation Details", "paragraph": "Every contribution goes directly toward our active community programs. Transfer via bank account or scan the UPI QR code below.", "account_holder": "", "bank_name": "", "account_number": "", "ifsc": "", "upi_id": "", "qr_image": "", "qr_title": "Donation QR Code", "qr_text": "Scan with any UPI app to contribute"}');
INSERT IGNORE INTO charity_popup (section_key, data) VALUES ('contact', '{"visible": true, "heading": "Contact Information", "phone": "", "email": "", "address": ""}');
UPDATE division_cards SET btn_type = 'page', btn_page_key = 'charitable_trust', btn_url = NULL WHERE btn_url = '/contact?division=Charitable%20Trust%20Enquiry';
UPDATE about_eco_cards SET btn_page_key = 'charitable_trust', btn_url = NULL WHERE btn_url = '/contact?division=Charitable%20Trust%20Enquiry';
UPDATE about_sections SET data = JSON_SET(data, '$.btn_page', 'charitable_trust', '$.btn_url', '') WHERE section_key = 'trust';

-- Testimonials
INSERT IGNORE INTO testimonial_settings (id, visible, eyebrow, heading, rating, review_count, count_label) VALUES (1, 1, 'Testimonials', 'What our clients say', '4.9', '30', 'Google reviews');
