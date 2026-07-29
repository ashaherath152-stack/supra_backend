/**
 * Service CTA module — the single call-to-action record shown on a
 * service's "CTA" tab. Built on the shared CRUD factory.
 */
const { pool } = require("../config/db");
const createCrudRouter = require("./crudFactory");

const columns = [
    "service_id",
    "cta_title",
    "cta_description",
    "button_text",
    "button_link"
];

// TEMPORARY diagnostic logging — confirms at server-start time exactly
// which file Node loaded for this route and what columns it's using.
// Remove once the mismatch is confirmed resolved.
console.log("ACTIVE SERVICE CTA ROUTE FILE:", __filename);
console.log("CTA COLUMNS:", columns);

module.exports = createCrudRouter(pool, {
    table: "service_cta",
    columns,
    orderBy: "id ASC"
});