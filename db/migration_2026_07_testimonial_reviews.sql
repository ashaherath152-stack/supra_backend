-- =========================================================================
-- SUPRA CONSULTING — Testimonials review-workflow migration (safe, additive)
-- ---------------------------------------------------------------------
-- Run this against your EXISTING database — do NOT re-run schema.sql,
-- which drops and rebuilds everything.
--
--   mysql -u root -p supra_db < backend/db/migration_2026_07_testimonial_reviews.sql
--
-- This only ADDS to the testimonials table:
--   - three new nullable/defaulted columns (email, project_name, featured)
--   - three new allowed values on the existing `status` column
--       (Pending, Approved, Rejected — alongside the existing
--        Published/Draft, which are untouched and keep working exactly
--        as they do today for testimonials you add directly in Admin)
--
-- Nothing is renamed, removed, or changed for existing rows — every
-- existing testimonial keeps its current status and displays exactly as
-- it does now.
-- =========================================================================

USE supra_db;

ALTER TABLE testimonials
  ADD COLUMN email VARCHAR(150) DEFAULT NULL AFTER role;

ALTER TABLE testimonials
  ADD COLUMN project_name VARCHAR(150) DEFAULT NULL AFTER email;

ALTER TABLE testimonials
  ADD COLUMN featured TINYINT(1) NOT NULL DEFAULT 0 AFTER status;

ALTER TABLE testimonials
  MODIFY COLUMN status ENUM('Published','Draft','Pending','Approved','Rejected')
  NOT NULL DEFAULT 'Published';
