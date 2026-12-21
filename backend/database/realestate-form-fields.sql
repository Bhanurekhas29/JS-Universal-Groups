-- Real Estate form: Preferred Locality, Budget Range and the consent line.
ALTER TABLE realestate_form_settings
  ADD COLUMN locality_label VARCHAR(80) NULL AFTER type_label,
  ADD COLUMN locality_hint VARCHAR(80) NULL AFTER locality_label,
  ADD COLUMN budget_label VARCHAR(80) NULL AFTER locality_hint,
  ADD COLUMN budget_hint VARCHAR(80) NULL AFTER budget_label,
  ADD COLUMN consent_enabled TINYINT(1) NOT NULL DEFAULT 1 AFTER email_hint,
  ADD COLUMN consent_text VARCHAR(300) NULL AFTER consent_enabled,
  ADD COLUMN consent_link_label VARCHAR(60) NULL AFTER consent_text;

CREATE TABLE IF NOT EXISTS realestate_form_options (
    id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
    kind       ENUM('locality','budget') NOT NULL,
    label      VARCHAR(150) NOT NULL,
    visible    TINYINT(1)   NOT NULL DEFAULT 1,
    sort_order SMALLINT     NOT NULL DEFAULT 0,
    PRIMARY KEY (id),
    KEY idx_re_opt_kind (kind, sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
