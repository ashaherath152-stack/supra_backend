-- =========================================================================
-- SUPRA CONSULTING — Additive migration (safe on a live database)
-- ---------------------------------------------------------------------
-- Run this against your EXISTING database (do NOT re-run schema.sql —
-- that file drops and rebuilds everything from scratch and would wipe
-- any real data you've added since).
--
--   mysql -u root -p supra_db < backend/db/migration_2026_07_add_missing_columns.sql
--
-- This only ADDS two columns that the application code already expects
-- but were missing from the database, which was the root cause of the
-- Services module and Messages module bugs. Nothing is dropped, renamed,
-- or deleted, and no existing rows are touched — both new columns are
-- nullable/defaulted so existing rows simply get the default value.
-- =========================================================================

USE supra_db;

-- Services module: the admin "Service Subtitle" field has always posted
-- to this column name, but it never existed on the table, so it was
-- silently discarded on save (see backend/routes/services.js).
ALTER TABLE services
  ADD COLUMN hero_subtitle VARCHAR(255) DEFAULT NULL AFTER image;

-- Messages module: admin.html's unread-count badge, status filter and
-- "mark as read" action all read/write is_read, but the column never
-- existed on the table, so every one of those requests failed with a
-- SQL "Unknown column 'is_read'" error (see backend/routes/messages.routes.js).
ALTER TABLE contacts
  ADD COLUMN is_read TINYINT(1) NOT NULL DEFAULT 0 AFTER message;
