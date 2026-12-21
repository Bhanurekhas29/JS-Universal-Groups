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
