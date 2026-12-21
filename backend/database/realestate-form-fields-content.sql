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
