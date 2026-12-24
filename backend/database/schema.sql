-- JS Universal Groups: database schema
-- Run in MySQL Workbench against js_groups_db (or: mysql -u root -p < schema.sql)

CREATE DATABASE IF NOT EXISTS js_groups_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE js_groups_db;

CREATE TABLE IF NOT EXISTS admins (
    id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
    full_name     VARCHAR(120) NOT NULL DEFAULT '',
    username      VARCHAR(50)  NOT NULL,
    email         VARCHAR(150) NULL,
    mobile        VARCHAR(20)  NULL,
    password_hash VARCHAR(255) NOT NULL,
    role          VARCHAR(50)  NOT NULL DEFAULT 'Super Admin',   -- 'Super Admin' or 'Custom'
    status        ENUM('active','inactive') NOT NULL DEFAULT 'active',
    created_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_admins_username (username),
    UNIQUE KEY uq_admins_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Images are never stored in the database (no BLOB / base64).
-- Store only a relative path as VARCHAR, e.g. media/products/abc123.jpg

-- Failed login attempts (used to rate-limit the admin login)
CREATE TABLE IF NOT EXISTS login_attempts (
    id           INT UNSIGNED NOT NULL AUTO_INCREMENT,
    ip_address   VARCHAR(45)  NOT NULL,
    attempted_at TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_login_attempts_ip_time (ip_address, attempted_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Upgrade for databases created before the role column existed (ignore the error if it already exists):
--   ALTER TABLE admins ADD COLUMN role VARCHAR(50) NOT NULL DEFAULT 'Super Admin' AFTER password_hash;

-- Website enquiries from the public contact form.
-- status: unread | read | archived (archived = soft delete, can be restored). Nothing is ever hard-deleted.
-- email_status/email_error record whether the notification email reached the client (the enquiry is saved either way).
CREATE TABLE IF NOT EXISTS enquiries (
    id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
    name        VARCHAR(120) NOT NULL,
    phone       VARCHAR(30)  NOT NULL,
    email       VARCHAR(150) NOT NULL,
    division    VARCHAR(150) NOT NULL DEFAULT '',
    source      VARCHAR(20)  NOT NULL DEFAULT 'contact', -- which form: contact | real_estate
    message     TEXT         NOT NULL,
    status      ENUM('unread','read','archived') NOT NULL DEFAULT 'unread',
    ip_address  VARCHAR(45)  NULL,
    email_status ENUM('pending','sent','failed') NOT NULL DEFAULT 'pending',
    email_error VARCHAR(500) NULL,
    created_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    read_at     TIMESTAMP    NULL DEFAULT NULL,
    archived_at TIMESTAMP    NULL DEFAULT NULL,
    PRIMARY KEY (id),
    KEY idx_enquiries_status_created (status, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Submissions per IP, used to limit spam on the public contact form
CREATE TABLE IF NOT EXISTS enquiry_attempts (
    id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
    ip_address VARCHAR(45)  NOT NULL,
    created_at TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_enq_attempts_ip (ip_address, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Page permissions per user (View / Add / Edit / Delete per page key).
-- Page keys are listed in backend/config/pages.php. Super Admin needs no rows.
CREATE TABLE IF NOT EXISTS user_permissions (
    id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id    INT UNSIGNED NOT NULL,
    page_key   VARCHAR(50)  NOT NULL,
    can_view   TINYINT(1)   NOT NULL DEFAULT 0,
    can_add    TINYINT(1)   NOT NULL DEFAULT 0,
    can_edit   TINYINT(1)   NOT NULL DEFAULT 0,
    can_delete TINYINT(1)   NOT NULL DEFAULT 0,
    PRIMARY KEY (id),
    UNIQUE KEY uq_user_page (user_id, page_key),
    CONSTRAINT fk_perm_user FOREIGN KEY (user_id) REFERENCES admins (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Brand & Credit: single row (id = 1). Logo columns hold relative paths only (e.g. media/brand/abc.png).
CREATE TABLE IF NOT EXISTS brand_settings (
    id              TINYINT UNSIGNED NOT NULL,
    website_name    VARCHAR(120) NOT NULL,
    slogan          VARCHAR(200) NULL,
    header_logo     VARCHAR(255) NULL,
    footer_logo     VARCHAR(255) NULL,
    favicon         VARCHAR(255) NULL,
    admin_logo      VARCHAR(255) NULL,
    credit_enabled  TINYINT(1)   NOT NULL DEFAULT 0,
    credit_company  VARCHAR(120) NULL,
    credit_link     VARCHAR(255) NULL,
    updated_at      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- SEO Settings: one row per page key (all values optional)
CREATE TABLE IF NOT EXISTS seo_settings (
    page_key           VARCHAR(50)  NOT NULL,
    meta_title         VARCHAR(255) NULL,
    meta_description   VARCHAR(500) NULL,
    primary_keywords   TEXT         NULL,
    secondary_keywords TEXT         NULL,
    updated_at         TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (page_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Email Settings: single row (id = 1). The SMTP password is stored ENCRYPTED (key lives in backend/.env).
CREATE TABLE IF NOT EXISTS email_settings (
    id             TINYINT UNSIGNED NOT NULL,
    enabled        TINYINT(1)   NOT NULL DEFAULT 0,
    provider       VARCHAR(20)  NOT NULL DEFAULT 'gmail',      -- gmail | hostinger
    smtp_host      VARCHAR(150) NULL,
    smtp_port      SMALLINT UNSIGNED NULL,
    encryption     VARCHAR(10)  NOT NULL DEFAULT 'tls',        -- tls (STARTTLS) | ssl
    email_id       VARCHAR(150) NULL,
    password_enc   TEXT         NULL,
    from_name      VARCHAR(120) NULL,
    from_email     VARCHAR(150) NULL,
    reply_to       VARCHAR(150) NULL,
    notify_to      VARCHAR(150) NULL,
    test_recipient VARCHAR(150) NULL,
    updated_at     TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Header (public website top strip, WhatsApp desks, menu links). Single row, id = 1.
CREATE TABLE IF NOT EXISTS header_settings (
    id                TINYINT UNSIGNED NOT NULL,
    show_strip        TINYINT(1)   NOT NULL DEFAULT 1,
    strip_text        VARCHAR(150) NULL,
    strip_email       VARCHAR(150) NULL,
    dubai_label       VARCHAR(40)  NULL,
    dubai_desk_name   VARCHAR(80)  NULL,
    dubai_number      VARCHAR(30)  NULL,
    india_label       VARCHAR(40)  NULL,
    india_desk_name   VARCHAR(80)  NULL,
    india_number      VARCHAR(30)  NULL,
    button_enabled    TINYINT(1)   NOT NULL DEFAULT 1,
    button_label      VARCHAR(40)  NULL,
    desk_menu_title   VARCHAR(60)  NULL,
    whatsapp_message  VARCHAR(300) NULL,
    updated_at        TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Menu links of the public header. page_key points to a fixed website page; label, visibility and order are editable.
CREATE TABLE IF NOT EXISTS header_links (
    page_key   VARCHAR(30) NOT NULL,
    label      VARCHAR(40) NOT NULL,
    visible    TINYINT(1)  NOT NULL DEFAULT 1,
    sort_order SMALLINT    NOT NULL DEFAULT 0,
    PRIMARY KEY (page_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Footer (public website). Single settings row + one list table for badges, quick links, destinations and legal links.
CREATE TABLE IF NOT EXISTS footer_settings (
    id                 TINYINT UNSIGNED NOT NULL,
    description        VARCHAR(500) NULL,
    quick_links_title  VARCHAR(60)  NULL,
    destinations_title VARCHAR(60)  NULL,
    offices_title      VARCHAR(60)  NULL,
    first_office_text  VARCHAR(80)  NULL,
    second_office_text VARCHAR(80)  NULL,
    hours_text         VARCHAR(120) NULL,
    copyright_text     VARCHAR(200) NULL,
    social_youtube     VARCHAR(300) NULL,
    social_facebook    VARCHAR(300) NULL,
    social_instagram   VARCHAR(300) NULL,
    social_twitter     VARCHAR(300) NULL,
    social_linkedin    VARCHAR(300) NULL,
    social_google      VARCHAR(300) NULL,
    updated_at         TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS footer_items (
    id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
    kind        ENUM('badge','quick','destination','legal') NOT NULL,
    label       VARCHAR(80)  NOT NULL,
    tone        VARCHAR(10)  NULL,
    target_type ENUM('page','custom') NULL,
    page_key    VARCHAR(30)  NULL,
    url         VARCHAR(300) NULL,
    visible     TINYINT(1)   NOT NULL DEFAULT 1,
    sort_order  SMALLINT     NOT NULL DEFAULT 0,
    PRIMARY KEY (id),
    KEY idx_kind_order (kind, sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Home page Hero. Single settings row + slides (images are files in backend/media/hero/, only the path is stored).
CREATE TABLE IF NOT EXISTS hero_settings (
    id             TINYINT UNSIGNED NOT NULL,
    pill_text      VARCHAR(80)  NULL,
    side_text      VARCHAR(120) NULL,
    headline       VARCHAR(200) NULL,
    paragraph      VARCHAR(500) NULL,
    btn1_enabled   TINYINT(1)   NOT NULL DEFAULT 1,
    btn1_label     VARCHAR(40)  NULL,
    btn1_type      ENUM('page','custom') NOT NULL DEFAULT 'page',
    btn1_page_key  VARCHAR(30)  NULL,
    btn1_url       VARCHAR(300) NULL,
    btn2_enabled   TINYINT(1)   NOT NULL DEFAULT 1,
    btn2_label     VARCHAR(40)  NULL,
    btn2_type      ENUM('page','custom') NOT NULL DEFAULT 'page',
    btn2_page_key  VARCHAR(30)  NULL,
    btn2_url       VARCHAR(300) NULL,
    updated_at     TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS hero_slides (
    id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
    image      VARCHAR(255) NOT NULL,
    alt        VARCHAR(150) NULL,
    number     VARCHAR(20)  NULL,
    title      VARCHAR(80)  NULL,
    text       VARCHAR(150) NULL,
    sort_order SMALLINT     NOT NULL DEFAULT 0,
    PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Home page "Divisions" section. Single settings row + cards (images are files in backend/media/divisions/, only the path is stored).
CREATE TABLE IF NOT EXISTS divisions_settings (
    id         TINYINT UNSIGNED NOT NULL,
    heading    VARCHAR(200) NULL,
    paragraph  VARCHAR(400) NULL,
    bg_image   VARCHAR(255) NULL,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS division_cards (
    id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
    image       VARCHAR(255) NULL,
    alt         VARCHAR(150) NULL,
    label       VARCHAR(100) NULL,
    title       VARCHAR(120) NOT NULL,
    description VARCHAR(400) NULL,
    btn_label   VARCHAR(40)  NULL,
    btn_type    ENUM('page','custom') NOT NULL DEFAULT 'page',
    btn_page_key VARCHAR(30) NULL,
    btn_url     VARCHAR(300) NULL,
    side_text   VARCHAR(60)  NULL,
    visible     TINYINT(1)   NOT NULL DEFAULT 1,
    sort_order  SMALLINT     NOT NULL DEFAULT 0,
    PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Home page "Target European Destinations" section: texts + "view all" link (single row) and the country cards.
CREATE TABLE IF NOT EXISTS target_destinations_settings (
    id            TINYINT UNSIGNED NOT NULL,
    heading       VARCHAR(200) NULL,
    paragraph     VARCHAR(400) NULL,
    link_enabled  TINYINT(1)   NOT NULL DEFAULT 1,
    link_label    VARCHAR(60)  NULL,
    link_type     ENUM('page','custom') NOT NULL DEFAULT 'page',
    link_page_key VARCHAR(30)  NULL,
    link_url      VARCHAR(300) NULL,
    initial_count TINYINT UNSIGNED NOT NULL DEFAULT 8,
    more_label    VARCHAR(40)  NULL,
    less_label    VARCHAR(40)  NULL,
    updated_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS target_destinations (
    id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
    country    VARCHAR(80)  NOT NULL,
    roles      VARCHAR(150) NULL,
    visible    TINYINT(1)   NOT NULL DEFAULT 1,
    sort_order SMALLINT     NOT NULL DEFAULT 0,
    PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Home page "In-Demand Job Categories" section: texts, button, background photo (single row) and the category cards.
CREATE TABLE IF NOT EXISTS job_categories_settings (
    id             TINYINT UNSIGNED NOT NULL,
    heading        VARCHAR(200) NULL,
    paragraph      VARCHAR(400) NULL,
    btn_enabled    TINYINT(1)   NOT NULL DEFAULT 1,
    btn_label      VARCHAR(60)  NULL,
    btn_type       ENUM('page','custom') NOT NULL DEFAULT 'page',
    btn_page_key   VARCHAR(30)  NULL,
    btn_url        VARCHAR(300) NULL,
    bg_image       VARCHAR(255) NULL,
    initial_count  TINYINT UNSIGNED NOT NULL DEFAULT 8,
    more_label     VARCHAR(40)  NULL,
    less_label     VARCHAR(40)  NULL,
    updated_at     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS job_categories (
    id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
    icon        VARCHAR(30)  NOT NULL DEFAULT 'briefcase',
    title       VARCHAR(100) NOT NULL,
    description VARCHAR(250) NULL,
    visible     TINYINT(1)   NOT NULL DEFAULT 1,
    sort_order  SMALLINT     NOT NULL DEFAULT 0,
    PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Home page "Contact Banner" (call to action): texts and three buttons. WhatsApp numbers come from the Header settings.
CREATE TABLE IF NOT EXISTS contact_banner_settings (
    id            TINYINT UNSIGNED NOT NULL,
    heading       VARCHAR(200) NULL,
    highlight     VARCHAR(120) NULL,
    paragraph     VARCHAR(400) NULL,
    dubai_enabled TINYINT(1)   NOT NULL DEFAULT 1,
    dubai_label   VARCHAR(40)  NULL,
    india_enabled TINYINT(1)   NOT NULL DEFAULT 1,
    india_label   VARCHAR(40)  NULL,
    form_enabled  TINYINT(1)   NOT NULL DEFAULT 1,
    form_label    VARCHAR(40)  NULL,
    form_type     ENUM('page','custom') NOT NULL DEFAULT 'page',
    form_page_key VARCHAR(30)  NULL,
    form_url      VARCHAR(300) NULL,
    updated_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Overseas Jobs page: hero section (single row). WhatsApp numbers come from the Header settings.
CREATE TABLE IF NOT EXISTS overseas_hero_settings (
    id            TINYINT UNSIGNED NOT NULL,
    pill          VARCHAR(80)  NULL,
    heading       VARCHAR(200) NULL,
    paragraph     VARCHAR(500) NULL,
    dubai_enabled TINYINT(1)   NOT NULL DEFAULT 1,
    dubai_label   VARCHAR(60)  NULL,
    india_enabled TINYINT(1)   NOT NULL DEFAULT 1,
    india_label   VARCHAR(60)  NULL,
    image_1       VARCHAR(255) NULL,
    alt_1         VARCHAR(150) NULL,
    image_2       VARCHAR(255) NULL,
    alt_2         VARCHAR(150) NULL,
    updated_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Overseas Jobs page "Available Job Opportunities": section texts (single row), country filter list, job category cards and their countries.
CREATE TABLE IF NOT EXISTS job_opps_settings (
    id            TINYINT UNSIGNED NOT NULL,
    heading       VARCHAR(200) NULL,
    subtitle      VARCHAR(300) NULL,
    count_label   VARCHAR(80)  NULL,
    all_label     VARCHAR(40)  NULL,
    empty_text    VARCHAR(150) NULL,
    bg_image      VARCHAR(255) NULL,
    initial_count TINYINT UNSIGNED NOT NULL DEFAULT 8,
    more_label    VARCHAR(40)  NULL,
    less_label    VARCHAR(40)  NULL,
    updated_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS job_opps_countries (
    id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
    name       VARCHAR(80)  NOT NULL,
    visible    TINYINT(1)   NOT NULL DEFAULT 1,
    sort_order SMALLINT     NOT NULL DEFAULT 0,
    PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS job_opps_cards (
    id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
    icon        VARCHAR(30)  NOT NULL DEFAULT 'briefcase',
    tag         VARCHAR(40)  NULL,
    title       VARCHAR(100) NOT NULL,
    description VARCHAR(300) NULL,
    btn_label   VARCHAR(60)  NULL,
    visible     TINYINT(1)   NOT NULL DEFAULT 1,
    sort_order  SMALLINT     NOT NULL DEFAULT 0,
    PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS job_opps_card_countries (
    card_id    INT UNSIGNED NOT NULL,
    country_id INT UNSIGNED NOT NULL,
    position   SMALLINT     NOT NULL DEFAULT 0,
    PRIMARY KEY (card_id, country_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Overseas Jobs page "How We Support You": section texts + notice box (single row) and the step cards.
CREATE TABLE IF NOT EXISTS support_settings (
    id             TINYINT UNSIGNED NOT NULL,
    heading        VARCHAR(200) NULL,
    subtitle       VARCHAR(300) NULL,
    bg_image       VARCHAR(255) NULL,
    initial_count  TINYINT UNSIGNED NOT NULL DEFAULT 4,
    more_label     VARCHAR(40)  NULL,
    less_label     VARCHAR(40)  NULL,
    notice_enabled TINYINT(1)   NOT NULL DEFAULT 1,
    notice_label   VARCHAR(60)  NULL,
    notice_text    VARCHAR(500) NULL,
    updated_at     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS support_steps (
    id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
    icon        VARCHAR(30)  NOT NULL DEFAULT 'briefcase',
    title       VARCHAR(100) NOT NULL,
    description VARCHAR(300) NULL,
    visible     TINYINT(1)   NOT NULL DEFAULT 1,
    sort_order  SMALLINT     NOT NULL DEFAULT 0,
    PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Real Estate page, hero section (single row).
CREATE TABLE IF NOT EXISTS realestate_hero_settings (
    id              TINYINT UNSIGNED NOT NULL,
    eyebrow         VARCHAR(100) NULL,
    brand_name      VARCHAR(100) NULL,
    tagline         VARCHAR(120) NULL,
    badge_enabled   TINYINT(1)   NOT NULL DEFAULT 1,
    badge_image     VARCHAR(255) NULL,
    badge_alt       VARCHAR(150) NULL,
    heading         VARCHAR(200) NULL,
    paragraph       VARCHAR(600) NULL,
    consult_enabled TINYINT(1)   NOT NULL DEFAULT 1,
    consult_label   VARCHAR(60)  NULL,
    wa_enabled      TINYINT(1)   NOT NULL DEFAULT 1,
    wa_label        VARCHAR(60)  NULL,
    photo           VARCHAR(255) NULL,
    photo_alt       VARCHAR(150) NULL,
    updated_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Real Estate page "Request a Coimbatore Property Consultation" form: texts (single row) and the property type choices.
CREATE TABLE IF NOT EXISTS realestate_form_settings (
    id            TINYINT UNSIGNED NOT NULL,
    heading       VARCHAR(200) NULL,
    subtitle      VARCHAR(400) NULL,
    name_label    VARCHAR(60)  NULL,
    name_hint     VARCHAR(80)  NULL,
    phone_label   VARCHAR(60)  NULL,
    phone_hint    VARCHAR(80)  NULL,
    type_label    VARCHAR(80)  NULL,
    locality_label VARCHAR(80) NULL,
    locality_hint VARCHAR(80)  NULL,
    budget_label  VARCHAR(80)  NULL,
    budget_hint   VARCHAR(80)  NULL,
    email_label   VARCHAR(60)  NULL,
    email_hint    VARCHAR(80)  NULL,
    consent_enabled TINYINT(1) NOT NULL DEFAULT 1,
    consent_text  VARCHAR(300) NULL,
    consent_link_label VARCHAR(60) NULL,
    btn_label     VARCHAR(60)  NULL,
    success_title VARCHAR(100) NULL,
    success_text  VARCHAR(300) NULL,
    again_label   VARCHAR(60)  NULL,
    updated_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS realestate_form_types (
    id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
    label      VARCHAR(150) NOT NULL,
    visible    TINYINT(1)   NOT NULL DEFAULT 1,
    sort_order SMALLINT     NOT NULL DEFAULT 0,
    PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- About page, hero section (single row).
CREATE TABLE IF NOT EXISTS about_hero_settings (
    id         TINYINT UNSIGNED NOT NULL,
    pill       VARCHAR(80)  NULL,
    heading    VARCHAR(200) NULL,
    paragraph  VARCHAR(600) NULL,
    photo      VARCHAR(255) NULL,
    photo_alt  VARCHAR(150) NULL,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- About page "desk cards": section settings (single row) and the desk cards. A card shows the Header page number of its desk (dubai or india).
CREATE TABLE IF NOT EXISTS about_desks_settings (
    id            TINYINT UNSIGNED NOT NULL,
    initial_count TINYINT UNSIGNED NOT NULL DEFAULT 4,
    more_label    VARCHAR(40) NULL,
    less_label    VARCHAR(40) NULL,
    updated_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS about_desks (
    id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
    label       VARCHAR(80)  NULL,
    title       VARCHAR(120) NOT NULL,
    description VARCHAR(300) NULL,
    desk        ENUM('dubai','india') NOT NULL DEFAULT 'dubai',
    visible     TINYINT(1)   NOT NULL DEFAULT 1,
    sort_order  SMALLINT     NOT NULL DEFAULT 0,
    PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- About page "The JS Universal Ecosystem": section settings (single row) and the cards.
CREATE TABLE IF NOT EXISTS about_eco_settings (
    id            TINYINT UNSIGNED NOT NULL,
    heading       VARCHAR(200) NULL,
    initial_count TINYINT UNSIGNED NOT NULL DEFAULT 6,
    more_label    VARCHAR(40) NULL,
    less_label    VARCHAR(40) NULL,
    updated_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS about_eco_cards (
    id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
    icon        VARCHAR(30)  NOT NULL DEFAULT 'briefcase',
    title       VARCHAR(100) NOT NULL,
    description VARCHAR(400) NULL,
    btn_label   VARCHAR(60)  NULL,
    btn_page_key VARCHAR(40) NULL,
    btn_url     VARCHAR(200) NULL,
    visible     TINYINT(1)   NOT NULL DEFAULT 1,
    sort_order  SMALLINT     NOT NULL DEFAULT 0,
    PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Real Estate page "Featured Coimbatore Portfolio": section settings (single row) and the property cards. Filter chips are made from the card types.
CREATE TABLE IF NOT EXISTS realestate_portfolio_settings (
    id            TINYINT UNSIGNED NOT NULL,
    heading       VARCHAR(200) NULL,
    subtitle      VARCHAR(400) NULL,
    all_label     VARCHAR(40)  NULL,
    initial_count TINYINT UNSIGNED NOT NULL DEFAULT 6,
    more_label    VARCHAR(40)  NULL,
    less_label    VARCHAR(40)  NULL,
    updated_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS realestate_portfolio_cards (
    id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
    image       VARCHAR(255) NULL,
    alt         VARCHAR(150) NULL,
    area        VARCHAR(40)  NULL,
    type        VARCHAR(40)  NOT NULL,
    title       VARCHAR(120) NOT NULL,
    description VARCHAR(300) NULL,
    price       VARCHAR(60)  NULL,
    btn_label   VARCHAR(40)  NULL,
    visible     TINYINT(1)   NOT NULL DEFAULT 1,
    sort_order  SMALLINT     NOT NULL DEFAULT 0,
    PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Contact page, hero section (single row). The photo is optional; overlay_strength is the dark layer over it (0-80 %).
CREATE TABLE IF NOT EXISTS contact_hero_settings (
    id               TINYINT UNSIGNED NOT NULL,
    pill             VARCHAR(80)  NULL,
    heading          VARCHAR(200) NULL,
    paragraph        VARCHAR(600) NULL,
    photo            VARCHAR(255) NULL,
    photo_alt        VARCHAR(150) NULL,
    overlay_enabled  TINYINT(1)   NOT NULL DEFAULT 0,
    overlay_strength TINYINT UNSIGNED NOT NULL DEFAULT 45,
    updated_at       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Contact page "Send an Inquiry" area: texts (single row), the Division dropdown choices.
-- Desk numbers and the email come from the Header page.
CREATE TABLE IF NOT EXISTS contact_inquiry_settings (
    id            TINYINT UNSIGNED NOT NULL,
    bg_image      VARCHAR(255) NULL,
    dubai_title   VARCHAR(100) NULL,
    dubai_icon    VARCHAR(20)  NOT NULL DEFAULT 'phone',
    dubai_text    VARCHAR(300) NULL,
    dubai_btn     VARCHAR(60)  NULL,
    india_title   VARCHAR(100) NULL,
    india_icon    VARCHAR(20)  NOT NULL DEFAULT 'chat',
    india_text    VARCHAR(300) NULL,
    india_btn     VARCHAR(60)  NULL,
    email_label   VARCHAR(80)  NULL,
    heading       VARCHAR(200) NULL,
    subtitle      VARCHAR(400) NULL,
    name_label    VARCHAR(60)  NULL,
    name_hint     VARCHAR(80)  NULL,
    phone_label   VARCHAR(60)  NULL,
    phone_hint    VARCHAR(80)  NULL,
    email_field_label VARCHAR(60) NULL,
    email_hint    VARCHAR(80)  NULL,
    division_label VARCHAR(60) NULL,
    message_label VARCHAR(80)  NULL,
    message_hint  VARCHAR(200) NULL,
    btn_label     VARCHAR(60)  NULL,
    success_title VARCHAR(100) NULL,
    success_text  VARCHAR(300) NULL,
    again_label   VARCHAR(60)  NULL,
    updated_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS contact_divisions (
    id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
    label      VARCHAR(150) NOT NULL,
    visible    TINYINT(1)   NOT NULL DEFAULT 1,
    sort_order SMALLINT     NOT NULL DEFAULT 0,
    PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Floating icons on the public website (WhatsApp / Call / Email). Numbers and email come from the Header settings.
CREATE TABLE IF NOT EXISTS floating_icons (
    id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
    icon_type  ENUM('whatsapp','call','email') NOT NULL,
    label      VARCHAR(40)  NOT NULL,
    desk       ENUM('dubai','india') NOT NULL DEFAULT 'dubai',
    message    VARCHAR(300) NULL,
    visible    TINYINT(1)   NOT NULL DEFAULT 1,
    sort_order SMALLINT     NOT NULL DEFAULT 0,
    PRIMARY KEY (id),
    KEY idx_floating_order (sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Legal pages shown as popups from the footer (Privacy Policy, Terms of Service, Disclaimer)
CREATE TABLE IF NOT EXISTS legal_pages (
    slug       VARCHAR(40)  NOT NULL,
    title      VARCHAR(100) NOT NULL,
    updated_on DATE         NULL,
    body       MEDIUMTEXT   NULL,
    visible    TINYINT(1)   NOT NULL DEFAULT 1,
    show_date  TINYINT(1)   NOT NULL DEFAULT 1,
    sort_order SMALLINT     NOT NULL DEFAULT 0,
    PRIMARY KEY (slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- FAQ sections (one per website page). Edited in Admin > Pages > FAQs.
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


CREATE TABLE IF NOT EXISTS realestate_form_options (
    id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
    kind       ENUM('locality','budget') NOT NULL,
    label      VARCHAR(150) NOT NULL,
    visible    TINYINT(1)   NOT NULL DEFAULT 1,
    sort_order SMALLINT     NOT NULL DEFAULT 0,
    PRIMARY KEY (id),
    KEY idx_re_opt_kind (kind, sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- About page extra sections: one JSON row per section (overview, stand, trust, connect, desks). Edited in Admin > Pages > About.
CREATE TABLE IF NOT EXISTS about_sections (
    section_key VARCHAR(30) NOT NULL,
    data        MEDIUMTEXT  NOT NULL,
    updated_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (section_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Charitable Trust popup
CREATE TABLE IF NOT EXISTS charity_popup (section_key VARCHAR(30) NOT NULL, data MEDIUMTEXT NOT NULL, updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, PRIMARY KEY (section_key)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Testimonials
CREATE TABLE IF NOT EXISTS testimonial_settings (id TINYINT UNSIGNED NOT NULL, visible TINYINT(1) NOT NULL DEFAULT 1, eyebrow VARCHAR(40) NOT NULL DEFAULT '', heading VARCHAR(150) NOT NULL DEFAULT '', rating VARCHAR(3) NOT NULL DEFAULT '', review_count VARCHAR(7) NOT NULL DEFAULT '', count_label VARCHAR(40) NOT NULL DEFAULT '', PRIMARY KEY (id)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS testimonials (id INT UNSIGNED NOT NULL AUTO_INCREMENT, name VARCHAR(80) NOT NULL, rating TINYINT UNSIGNED NOT NULL DEFAULT 5, body TEXT NOT NULL, show_as VARCHAR(10) NOT NULL DEFAULT 'initials', photo VARCHAR(255) NULL, visible TINYINT(1) NOT NULL DEFAULT 1, sort_order INT NOT NULL DEFAULT 0, PRIMARY KEY (id), KEY idx_testimonials_sort (sort_order)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
