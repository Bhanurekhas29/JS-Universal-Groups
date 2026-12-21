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
