-- Footer social links: adds a Google (business profile) link and sets Facebook, Instagram and Google.
ALTER TABLE footer_settings ADD COLUMN social_google VARCHAR(300) NULL AFTER social_linkedin;
UPDATE footer_settings SET
  social_facebook = 'https://www.facebook.com/share/1ATZiwRiD1/',
  social_instagram = 'https://www.instagram.com/js_universal_group?cnvx=azU2eWtpbGUwdmFy',
  social_google = 'https://share.google/3lJB1P2cvp9Uf6gkC'
WHERE id = 1;
