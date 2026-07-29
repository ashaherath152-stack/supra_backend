
const express = require("express");

function createCrudRouter(pool, { table, columns, orderBy = "created_at DESC" }) {
  const router = express.Router();

  const setClause = columns.map((c) => `${c} = ?`).join(", ");
  const insertCols = columns.join(", ");
  const insertPlaceholders = columns.map(() => "?").join(", ");

  // GET all
  router.get("/", async (req, res) => {
    try {
      const { status } = req.query;

      let sql = `SELECT * FROM ${table}`;
      const params = [];

      if (status) {
        sql += " WHERE status = ?";
        params.push(status);
      }

      sql += ` ORDER BY ${orderBy}`;

      const [rows] = await pool.query(sql, params);
      res.json(rows);

    } catch (err) {
      console.error(`[${table}] list error:`, err.message);
      res.status(500).json({
        success: false,
        message: "Failed to load records."
      });
    }
  });

  // ==========================
  // IMPORTANT:
  // /service/:serviceId MUST COME BEFORE /:id
  // ==========================
router.get("/service/:serviceId", async (req, res) => {
    console.log("SERVICE ROUTE HIT");
    console.log("TABLE =", table);
    console.log("SERVICE ID =", req.params.serviceId);

    try {
        const [rows] = await pool.query(
            `SELECT * FROM ${table} WHERE service_id = ? ORDER BY ${orderBy}`,
            [req.params.serviceId]
        );

        console.log("ROWS =", rows);

        res.json(rows);

    } catch (err) {
        console.error(err);
        res.status(500).json(err);
    }
});

  // GET single record
  router.get("/:id", async (req, res) => {
    try {

      const [rows] = await pool.query(
        `SELECT * FROM ${table} WHERE id = ?`,
        [req.params.id]
      );

      if (!rows.length) {
        return res.status(404).json({
          success: false,
          message: "Not found."
        });
      }

      res.json(rows[0]);

    } catch (err) {

      console.error(`[${table}] get error:`, err.message);

      res.status(500).json({
        success: false,
        message: "Failed to load record."
      });

    }
  });

  // CREATE
  router.post("/", async (req, res) => {
    try {

      const values = columns.map((c) =>
        req.body[c] === undefined ? null : req.body[c]
      );

      const [result] = await pool.query(
        `INSERT INTO ${table} (${insertCols})
         VALUES (${insertPlaceholders})`,
        values
      );

      res.status(201).json({
        success: true,
        id: result.insertId
      });

    } catch (err) {

      console.error(`[${table}] create error:`, err);

      res.status(500).json({
        success: false,
        message: err.message
      });

    }
  });

  // UPDATE
  router.put("/:id", async (req, res) => {
    try {

      const values = columns.map((c) =>
        req.body[c] === undefined ? null : req.body[c]
      );

      const [result] = await pool.query(
        `UPDATE ${table}
         SET ${setClause}
         WHERE id = ?`,
        [...values, req.params.id]
      );

      if (!result.affectedRows) {
        return res.status(404).json({
          success: false,
          message: "Not found."
        });
      }

      res.json({
        success: true
      });

    } catch (err) {

      console.error(`[${table}] update error:`, err);

      res.status(500).json({
        success: false,
        message: err.message
      });

    }
  });

  // DELETE ALL CHILD RECORDS OF A SERVICE
  router.delete("/service/:serviceId", async (req, res) => {
    try {

      await pool.query(
        `DELETE FROM ${table}
         WHERE service_id = ?`,
        [req.params.serviceId]
      );

      res.json({
        success: true
      });

    } catch (err) {

      console.error(`[${table}] delete service error:`, err);

      res.status(500).json({
        success: false,
        message: err.message
      });

    }
  });

  // DELETE SINGLE RECORD
  router.delete("/:id", async (req, res) => {
    try {

      const [result] = await pool.query(
        `DELETE FROM ${table}
         WHERE id = ?`,
        [req.params.id]
      );

      if (!result.affectedRows) {
        return res.status(404).json({
          success: false,
          message: "Not found."
        });
      }

      res.json({
        success: true
      });

    } catch (err) {

      console.error(`[${table}] delete error:`, err);

      res.status(500).json({
        success: false,
        message: err.message
      });

    }
  });

  return router;
}

module.exports = createCrudRouter;