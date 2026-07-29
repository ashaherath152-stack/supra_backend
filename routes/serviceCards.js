/**
 * Service Cards module — child records shown on a service's detail tabs
 * ("Cards" tab in the admin Service modal). Built on the shared CRUD
 * factory, same pattern as service-process/faq/clients/cta.
 */
const { pool } = require("../config/db");
const createCrudRouter = require("./crudFactory");

module.exports = createCrudRouter(pool, {
    table: "service_cards",
    columns: [
        "service_id",
        "title",
        "description",
        "image",
        "sort_order"
    ],
    orderBy: "sort_order ASC, id ASC"
});
