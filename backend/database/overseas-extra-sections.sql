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
