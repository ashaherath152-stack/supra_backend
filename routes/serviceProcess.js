/**
 * Service Process module — child records shown on a service's "Process"
 * tab. Built on the shared CRUD factory.
 */
const { pool } = require("../config/db");
const createCrudRouter = require("./crudFactory");

module.exports = createCrudRouter(pool, {
    table: "service_process",
    columns: [
        "service_id",
        "title",
        "description",
        "sort_order"
    ],
    orderBy: "sort_order ASC, id ASC"
});
