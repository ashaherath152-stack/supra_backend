/**
 * Service FAQ module — child records shown on a service's "FAQ" tab.
 * Built on the shared CRUD factory.
 */
const { pool } = require("../config/db");
const createCrudRouter = require("./crudFactory");

module.exports = createCrudRouter(pool, {
    table: "service_faq",
    columns: [
        "service_id",
        "question",
        "answer",
        "sort_order"
    ],
    orderBy: "sort_order ASC, id ASC"
});