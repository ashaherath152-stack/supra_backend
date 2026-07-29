/**
 * Service Clients module — child records shown on a service's "Clients"
 * tab. Built on the shared CRUD factory.
 */
const { pool } = require("../config/db");
const createCrudRouter = require("./crudFactory");

module.exports = createCrudRouter(pool, {
    table: "service_clients",
    columns: [
        "service_id",
        "client_name",
        "company",
        "logo",
        "sort_order"
    ],
    orderBy: "sort_order ASC, id ASC"
});
