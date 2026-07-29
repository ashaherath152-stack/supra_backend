/**
 * Public "Leave a Review" submission — writes into the EXISTING
 * testimonials table (same one the admin Testimonials module manages),
 * not a new table or a new admin page. Deliberately a separate,
 * hand-written endpoint from the admin CRUD at /api/testimonials: a
 * public, unauthenticated submitter must never be able to set their own
 * `status` or `featured` value directly through the request body (that
 * would let anyone publish themselves immediately) — those two fields
 * are always forced server-side here, regardless of what's posted.
 *
 * Admin-side moderation (approve/reject/feature/edit/delete) reuses the
 * existing /api/testimonials CRUD endpoints untouched — no new admin
 * endpoint was needed for that.
 */
const express = require("express");

function createTestimonialReviewRouter(pool) {
  const router = express.Router();

  // POST /api/testimonial-reviews — public review submission
  router.post("/", async (req, res) => {
    try {
      const { client_name, email, company, project_name, rating, quote, avatar } = req.body;

      if (!client_name || !email || !quote) {
        return res.status(400).json({ success: false, message: "Name, email and review message are required." });
      }

      const ratingNum = Number(rating);
      const safeRating = Number.isInteger(ratingNum) && ratingNum >= 1 && ratingNum <= 5 ? ratingNum : 5;

      await pool.query(
        `INSERT INTO testimonials
           (client_name, company, role, email, project_name, rating, quote, avatar, status, featured)
         VALUES (?, ?, NULL, ?, ?, ?, ?, ?, 'Pending', 0)`,
        [client_name, company || null, email, project_name || null, safeRating, quote, avatar || null]
      );

      res.status(201).json({
        success: true,
        message: "Thank you — your review has been submitted and is awaiting approval.",
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ success: false, message: err.message });
    }
  });

  return router;
}

module.exports = createTestimonialReviewRouter;
