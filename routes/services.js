/**
 * Services module — top-level "Service" records (Structural Engineering,
 * Land Surveying, etc). Built on the shared CRUD factory, same pattern as
 * Projects/Gallery/Testimonials/Team, but kept in its own file (like
 * Projects) so the column list — which must match backend/db/schema.sql
 * exactly — lives next to the rest of the Services module instead of
 * buried inside server.js.
 *
 * Columns match the `services` table:
 *   id, title, category, image, short_description, sort_order, status,
 *   created_at, updated_at
 */
const { pool } = require("../config/db");
const createCrudRouter = require("./crudFactory");

module.exports = createCrudRouter(pool, {
  table: "services",
columns: [
  "title",
  "category",
  "image",
  "hero_subtitle",
  "short_description",
  "sort_order",
  "status"
],
  orderBy: "sort_order ASC, id ASC",
});