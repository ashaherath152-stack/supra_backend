/**
 * Self-healing schema check for the testimonials review-workflow columns.
 *
 * Root cause of the "Unknown column 'email'" error: the backend code
 * (correctly) expects email / project_name / featured on `testimonials`,
 * and an additive migration script was provided to add them — but if
 * that script is never actually run against a given database, the code
 * and the live schema drift apart and every review submission 500s.
 *
 * Rather than depend on a separate manual step that can be missed, this
 * runs once on every server startup, inspects the ACTUAL live schema via
 * INFORMATION_SCHEMA (never assumes what already exists), and adds only
 * whatever is genuinely missing. It is fully idempotent — running it
 * against a database that's already up to date does nothing at all — so
 * it's safe to leave in permanently. Nothing is ever renamed or dropped.
 */

async function ensureTestimonialsSchema(pool) {
  try {
    const [existingCols] = await pool.query(
      `SELECT COLUMN_NAME, COLUMN_TYPE
         FROM INFORMATION_SCHEMA.COLUMNS
        WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'testimonials'`
    );

    if (!existingCols.length) {
      // testimonials table doesn't exist at all yet — nothing this
      // module is responsible for; schema.sql / initial setup handles
      // table creation, not this additive-only check.
      return;
    }

    const colNames = new Set(existingCols.map((c) => c.COLUMN_NAME));
    const statusCol = existingCols.find((c) => c.COLUMN_NAME === "status");

    if (!colNames.has("email")) {
      await pool.query(`ALTER TABLE testimonials ADD COLUMN email VARCHAR(150) DEFAULT NULL AFTER role`);
      console.log("[schema] testimonials: added missing column 'email'");
    }

    if (!colNames.has("project_name")) {
      await pool.query(`ALTER TABLE testimonials ADD COLUMN project_name VARCHAR(150) DEFAULT NULL AFTER email`);
      console.log("[schema] testimonials: added missing column 'project_name'");
    }

    if (!colNames.has("featured")) {
      await pool.query(`ALTER TABLE testimonials ADD COLUMN featured TINYINT(1) NOT NULL DEFAULT 0 AFTER status`);
      console.log("[schema] testimonials: added missing column 'featured'");
    }

    if (statusCol && !statusCol.COLUMN_TYPE.includes("Pending")) {
      await pool.query(
        `ALTER TABLE testimonials
         MODIFY COLUMN status ENUM('Published','Draft','Pending','Approved','Rejected')
         NOT NULL DEFAULT 'Published'`
      );
      console.log("[schema] testimonials: expanded status enum to include Pending/Approved/Rejected");
    }
  } catch (err) {
    console.error("[schema] testimonials self-check failed:", err.message);
  }
}

module.exports = { ensureTestimonialsSchema };
