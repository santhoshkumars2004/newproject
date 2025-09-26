const express = require("express");
const pool = require("./db");
const nodemailer = require("nodemailer");

const router = express.Router();
const TABLE_NAME = process.env.SPECS_TABLE || "product_specs_wide";

async function ensureRowNo(clientOrPool) {
  await clientOrPool.query(`ALTER TABLE ${TABLE_NAME} ADD COLUMN IF NOT EXISTS row_no INT`);
  await clientOrPool.query(`WITH missing AS (
    SELECT ctid, ROW_NUMBER() OVER (ORDER BY ctid) AS rn
    FROM ${TABLE_NAME}
    WHERE row_no IS NULL
  )
  UPDATE ${TABLE_NAME} t
  SET row_no = m.rn
  FROM missing m
  WHERE t.ctid = m.ctid`);
}

async function getColumnWhitelist(client) {
  const { rows } = await client.query(
    `SELECT column_name FROM information_schema.columns WHERE table_name = $1`,
    [TABLE_NAME]
  );
  return rows.map((r) => r.column_name);
}

function findMatchingColumn(columns, requested) {
  if (!requested) return null;
  // Exact match first
  if (columns.includes(requested)) return requested;
  // Case-insensitive and tolerate trailing spaces in DB columns
  const reqNorm = String(requested).trim().toLowerCase();
  const match = columns.find((c) => c.trim().toLowerCase() === reqNorm || c.toLowerCase().startsWith(reqNorm));
  return match || null;
}

// GET /api/specs -> return all rows from the specs table
router.get("/", async (req, res) => {
  try {
    // Ensure row_no column exists and is backfilled
    await ensureRowNo(pool);
    const { rows } = await pool.query(`SELECT * FROM ${TABLE_NAME} ORDER BY row_no`);
    res.json(rows);
  } catch (err) {
    console.error("Failed to fetch specs:", err);
    res.status(500).json({ error: "Failed to fetch specs", details: err.message });
  }
});

// GET /api/specs/switch -> return only SWITCH product data
router.get("/switch", async (req, res) => {
  try {
    // Return the full row so the client can use fallback columns like __EMPTY
    await ensureRowNo(pool);
    const { rows } = await pool.query(`
      SELECT *
      FROM ${TABLE_NAME}
      WHERE "SWITCH" IS NOT NULL
      ORDER BY row_no
    `);
    
    res.json(rows);
  } catch (err) {
    console.error("Failed to fetch SWITCH specs:", err);
    res.status(500).json({ error: "Failed to fetch SWITCH specs", details: err.message });
  }
});

// GET /api/specs/q6v2 -> return only Q6V2 product data
router.get("/q6v2", async (req, res) => {
  try {
    await ensureRowNo(pool);
    const { rows } = await pool.query(`
      SELECT *
      FROM ${TABLE_NAME} 
      WHERE "Q6V2" IS NOT NULL
      ORDER BY row_no
    `);
    
    res.json(rows);
  } catch (err) {
    console.error("Failed to fetch Q6V2 specs:", err);
    res.status(500).json({ error: "Failed to fetch Q6V2 specs", details: err.message });
  }
});

// GET /api/specs/netra-v4 -> return only NETRA V4 product data
router.get("/netra-v4", async (req, res) => {
  try {
    await ensureRowNo(pool);
    const { rows } = await pool.query(`
      SELECT *
      FROM ${TABLE_NAME} 
      WHERE "NETRA V4 " IS NOT NULL
      ORDER BY row_no
    `);
    
    res.json(rows);
  } catch (err) {
    console.error("Failed to fetch NETRA V4 specs:", err);
    res.status(500).json({ error: "Failed to fetch NETRA V4 specs", details: err.message });
  }
});

// GET /api/specs/netra-v4-pro -> return only NETRA V4 PRO product data (column name may have trailing space)
router.get("/netra-v4-pro", async (req, res) => {
  try {
    await ensureRowNo(pool);
    const tableName = TABLE_NAME;
    // Find the exact column name that starts with 'NETRA V4 PRO' (handles trailing spaces)
    const { rows: cols } = await pool.query(
      `SELECT column_name FROM information_schema.columns 
       WHERE table_name = $1 AND column_name ILIKE 'NETRA V4 PRO%'
       ORDER BY column_name LIMIT 1`,
      [tableName]
    );

    if (!cols.length) {
      return res.status(404).json({ error: "NETRA V4 PRO column not found in specs table" });
    }

    const col = cols[0].column_name;
    const query = `SELECT * FROM ${tableName} WHERE "${col}" IS NOT NULL ORDER BY row_no`;
    const { rows } = await pool.query(query);
    res.json(rows);
  } catch (err) {
    console.error("Failed to fetch NETRA V4 PRO specs:", err);
    res.status(500).json({ error: "Failed to fetch NETRA V4 PRO specs", details: err.message });
  }
});

// GET /api/specs/netra-v3plus -> return only Netra V3+ product data
router.get("/netra-v3plus", async (req, res) => {
  try {
    await ensureRowNo(pool);
    const { rows } = await pool.query(`
      SELECT *
      FROM ${TABLE_NAME} 
      WHERE "Netra V3+" IS NOT NULL
      ORDER BY row_no
    `);
    
    res.json(rows);
  } catch (err) {
    console.error("Failed to fetch Netra V3+ specs:", err);
    res.status(500).json({ error: "Failed to fetch Netra V3+ specs", details: err.message });
  }
});

// GET /api/specs/q4i -> return only Q4i product data
router.get("/q4i", async (req, res) => {
  try {
    await ensureRowNo(pool);
    const { rows } = await pool.query(`
      SELECT *
      FROM ${TABLE_NAME} 
      WHERE "Q4i " IS NOT NULL
      ORDER BY row_no
    `);
    
    res.json(rows);
  } catch (err) {
    console.error("Failed to fetch Q4i specs:", err);
    res.status(500).json({ error: "Failed to fetch Q4i specs", details: err.message });
  }
});

// GET /api/specs/ninja -> return only NINJA product data
router.get("/ninja", async (req, res) => {
  try {
    await ensureRowNo(pool);
    const { rows } = await pool.query(`
      SELECT *
      FROM ${TABLE_NAME} 
      WHERE "NINJA " IS NOT NULL
      ORDER BY row_no
    `);
    
    res.json(rows);
  } catch (err) {
    console.error("Failed to fetch NINJA specs:", err);
    res.status(500).json({ error: "Failed to fetch NINJA specs", details: err.message });
  }
});

// GET /api/specs/ryno -> return only RYNO product data
router.get("/ryno", async (req, res) => {
  try {
    await ensureRowNo(pool);
    const { rows } = await pool.query(`
      SELECT *
      FROM ${TABLE_NAME} 
      WHERE "RYNO " IS NOT NULL
      ORDER BY row_no
    `);
    
    res.json(rows);
  } catch (err) {
    console.error("Failed to fetch RYNO specs:", err);
    res.status(500).json({ error: "Failed to fetch RYNO specs", details: err.message });
  }
});

// GET /api/specs/ryno-lite -> return only RYNO Lite product data
router.get("/ryno-lite", async (req, res) => {
  try {
    await ensureRowNo(pool);
    const { rows } = await pool.query(`
      SELECT *
      FROM ${TABLE_NAME} 
      WHERE "RYNO Lite" IS NOT NULL
      ORDER BY row_no
    `);
    
    res.json(rows);
  } catch (err) {
    console.error("Failed to fetch RYNO Lite specs:", err);
    res.status(500).json({ error: "Failed to fetch RYNO Lite specs", details: err.message });
  }
});

// GET /api/specs/q6 -> return only Q6 product data
router.get("/q6", async (req, res) => {
  try {
    await ensureRowNo(pool);
    const { rows } = await pool.query(`
      SELECT *
      FROM ${TABLE_NAME} 
      WHERE "Q6" IS NOT NULL
      ORDER BY row_no
    `);
    
    res.json(rows);
  } catch (err) {
    console.error("Failed to fetch Q6 specs:", err);
    res.status(500).json({ error: "Failed to fetch Q6 specs", details: err.message });
  }
});

// GET /api/specs/mapped?product=SWITCH
// Returns rows as { rowKeyColumn, rowKey, column, value, rowNo }
router.get("/mapped", async (req, res) => {
  try {
    const productParam = String(req.query.product || "").trim();
    if (!productParam) {
      return res.status(400).json({ error: "Missing product query param. Example: ?product=SWITCH" });
    }

    await ensureRowNo(pool);
    const whitelist = await getColumnWhitelist(pool);
    const column = findMatchingColumn(whitelist, productParam);
    if (!column) {
      return res.status(400).json({ error: "Unknown product column", product: productParam });
    }

    const { rows } = await pool.query(`
      SELECT row_no, "Specification", "${column}" AS value
      FROM ${TABLE_NAME}
      WHERE "${column}" IS NOT NULL
      ORDER BY row_no
    `);

    const mapped = rows.map((r) => ({
      rowKeyColumn: "Specification",
      rowKey: r.Specification ?? "",
      column,
      value: r.value ?? "",
      rowNo: r.row_no ?? null,
    }));

    res.json(mapped);
  } catch (err) {
    console.error("Failed to fetch mapped specs:", err);
    res.status(500).json({ error: "Failed to fetch mapped specs", details: err.message });
  }
});

// Diagnostics: ping DB and show table info
router.get("/_ping", async (req, res) => {
  try {
    const pong = await pool.query("SELECT 1 as ok");
    const count = await pool.query(`SELECT COUNT(*)::int as count FROM ${TABLE_NAME}`);
    res.json({ ok: pong.rows[0].ok === 1, table: TABLE_NAME, count: count.rows[0].count });
  } catch (err) {
    console.error("DB ping failed:", err);
    res.status(500).json({ error: "DB ping failed", details: err.message });
  }
});

// POST /api/specs/variant -> create a new variant column and populate with data
router.post("/variant", async (req, res) => {
  const client = await pool.connect();
  try {
    const { variantName, variantKey, specifications } = req.body || {};
    
    if (!variantName || !variantKey) {
      return res.status(400).json({ error: "variantName and variantKey are required" });
    }

    // Clean the variant key to be a valid column name
    const cleanVariantKey = variantKey.replace(/[^a-zA-Z0-9\s]/g, '').replace(/\s+/g, ' ').trim();
    if (!cleanVariantKey) {
      return res.status(400).json({ error: "Invalid variant key" });
    }

    // Add the new column to the table
    await client.query(`ALTER TABLE ${TABLE_NAME} ADD COLUMN IF NOT EXISTS "${cleanVariantKey}" TEXT`);

    // Insert specification data
    const insertPromises = [];
    for (const [specKey, specValue] of Object.entries(specifications || {})) {
      if (specValue && specValue.trim()) {
        // Find existing row with this specification
        const { rows: existingRows } = await client.query(`
          SELECT row_no FROM ${TABLE_NAME} 
          WHERE "Specification" = $1 OR "Product Name (Market Facing)" = $1
          LIMIT 1
        `, [specKey]);

        if (existingRows.length > 0) {
          // Update existing row
          await client.query(`
            UPDATE ${TABLE_NAME} 
            SET "${cleanVariantKey}" = $1 
            WHERE row_no = $2
          `, [specValue.trim(), existingRows[0].row_no]);
        } else {
          // Insert new row
          await client.query(`
            INSERT INTO ${TABLE_NAME} ("Specification", "${cleanVariantKey}")
            VALUES ($1, $2)
          `, [specKey, specValue.trim()]);
        }
      }
    }

    // Ensure row_no is backfilled
    await ensureRowNo(client);

    res.status(201).json({ 
      ok: true, 
      variantName, 
      variantKey: cleanVariantKey,
      message: "Variant created successfully" 
    });
  } catch (err) {
    console.error("Failed to create variant:", err);
    res.status(500).json({ error: "Failed to create variant", details: err.message });
  } finally {
    client.release();
  }
});

module.exports = router;

// ----------------------- Write APIs -----------------------

// PATCH /api/specs/cell
// { rowKeyColumn, rowKey, column, value }
router.patch("/cell", async (req, res) => {
  const client = await pool.connect();
  try {
    const { rowKeyColumn, rowKey, column, value, rowNo } = req.body || {};
    if (!rowKeyColumn || rowKey == null || !column) {
      return res.status(400).json({ error: "rowKeyColumn, rowKey and column are required" });
    }
    const whitelist = await getColumnWhitelist(client);
    const dbRowKeyCol = findMatchingColumn(whitelist, rowKeyColumn);
    const dbTargetCol = findMatchingColumn(whitelist, column);
    if (!dbRowKeyCol || !dbTargetCol) {
      return res.status(400).json({ error: "Invalid column name", details: { rowKeyColumn, column } });
    }

    // Primary attempt: update matching both the key and the specific row_no (if provided)
    let sql = `UPDATE ${TABLE_NAME} SET "${dbTargetCol}" = $1 WHERE LOWER(TRIM("${dbRowKeyCol}"::text)) = LOWER(TRIM($2))`;
    let params = [value, rowKey];
    if (rowNo != null) { sql += ` AND row_no = $3`; params.push(rowNo); }
    let result = await client.query(sql, params);

    // Fallback: if a rowNo was provided but no row matched (because row_no is NULL in DB),
    // lock this row in place by assigning row_no to the provided value in the same update.
    if (result.rowCount === 0 && rowNo != null) {
      sql = `UPDATE ${TABLE_NAME} SET "${dbTargetCol}" = $1, row_no = $3 WHERE LOWER(TRIM("${dbRowKeyCol}"::text)) = LOWER(TRIM($2)) AND row_no IS NULL`;
      params = [value, rowKey, rowNo];
      result = await client.query(sql, params);
    }

    // After any update, ensure row_no is backfilled so order stays stable for all rows
    await ensureRowNo(client);
    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Row not found" });
    }
    res.json({ ok: true, updated: result.rowCount });
  } catch (err) {
    console.error("Failed to update cell:", err);
    res.status(500).json({ error: "Failed to update cell", details: err.message });
  } finally {
    client.release();
  }
});

// POST /api/specs/row -> insert a new row
router.post("/row", async (req, res) => {
  const client = await pool.connect();
  try {
    const body = req.body || {};
    const whitelist = await getColumnWhitelist(client);
    const columns = Object.keys(body).map((k) => findMatchingColumn(whitelist, k)).filter(Boolean);
    if (columns.length === 0) {
      return res.status(400).json({ error: "No valid columns provided" });
    }
    // Next row_no
    await client.query(`ALTER TABLE ${TABLE_NAME} ADD COLUMN IF NOT EXISTS row_no INT`);
    const { rows: maxRows } = await client.query(`SELECT COALESCE(MAX(row_no), 0) AS max FROM ${TABLE_NAME}`);
    const next = Number(maxRows[0].max || 0) + 1;
    if (!columns.includes("row_no")) {
      columns.push("row_no");
    }
    const values = columns.map((c) => (c === "row_no" ? next : (body[c] ?? body[Object.keys(body).find((k) => k.trim().toLowerCase() === c.trim().toLowerCase())])));
    const placeholders = values.map((_, i) => `$${i + 1}`).join(", ");
    const colList = columns.map((c) => `"${c}"`).join(", ");
    const sql = `INSERT INTO ${TABLE_NAME} (${colList}) VALUES (${placeholders}) RETURNING *`;
    const { rows } = await client.query(sql, values);
    res.status(201).json({ ok: true, row: rows[0] });
  } catch (err) {
    console.error("Failed to insert row:", err);
    res.status(500).json({ error: "Failed to insert row", details: err.message });
  } finally {
    client.release();
  }
});

// DELETE /api/specs/row -> delete by row key
// body: { rowKeyColumn, rowKey }
router.delete("/row", async (req, res) => {
  const client = await pool.connect();
  try {
    const { rowKeyColumn, rowKey, rowNo } = req.body || {};
    if (!rowKeyColumn || rowKey == null) {
      // Fallback mode: try to delete by scanning common key columns
      const key = rowKey;
      if (key == null) return res.status(400).json({ error: "rowKey is required" });
      const { rows: cols } = await client.query(
        `SELECT column_name FROM information_schema.columns WHERE table_name = $1`,
        [TABLE_NAME]
      );
      const candidates = cols
        .map((r) => r.column_name)
        .filter((c) => /^(Specification|Product Name \(Market Facing\)|__EMPTY)/i.test(c));
      if (candidates.length === 0) return res.status(400).json({ error: "No candidate columns" });
      const orConds = candidates.map((c, i) => `LOWER(TRIM("${c}"::text)) = LOWER(TRIM($${i + 1}))`).join(" OR ");
      let sql = `DELETE FROM ${TABLE_NAME} WHERE ctid IN (SELECT ctid FROM ${TABLE_NAME} WHERE ${orConds} LIMIT 1)`;
      const { rowCount } = await client.query(sql, candidates.map(() => key));
      if (rowCount === 0) return res.status(404).json({ error: "Row not found" });
      return res.json({ ok: true, deleted: rowCount, fallback: true });
    }
    const whitelist = await getColumnWhitelist(client);
    const dbRowKeyCol = findMatchingColumn(whitelist, rowKeyColumn);
    if (!dbRowKeyCol) return res.status(400).json({ error: "Invalid rowKeyColumn" });
    // Try strict column match first with normalized comparison and same row_no to avoid order shift
    let sql = `DELETE FROM ${TABLE_NAME} WHERE LOWER(TRIM("${dbRowKeyCol}"::text)) = LOWER(TRIM($1))`;
    let params = [rowKey];
    if (rowNo != null) { sql += ` AND row_no = $2`; params.push(rowNo); }
    let result = await client.query(sql, params);
    if (result.rowCount === 0) {
      // Fallback: try across common key columns (handles wrong column hint)
      const candidates = whitelist.filter((c) => /^(Specification|Product Name \(Market Facing\)|__EMPTY)/i.test(c));
      if (candidates.length > 0) {
        const orConds = candidates.map((c, i) => `LOWER(TRIM("${c}"::text)) = LOWER(TRIM($${i + 1}))`).join(" OR ");
        sql = `DELETE FROM ${TABLE_NAME} WHERE ctid IN (SELECT ctid FROM ${TABLE_NAME} WHERE ${orConds} LIMIT 1)`;
        result = await client.query(sql, candidates.map(() => rowKey));
      }
    }
    if (result.rowCount === 0) return res.status(404).json({ error: "Row not found" });
    res.json({ ok: true, deleted: result.rowCount });
  } catch (err) {
    console.error("Failed to delete row:", err);
    res.status(500).json({ error: "Failed to delete row", details: err.message });
  } finally {
    client.release();
  }
});

// POST /api/specs/notify-update
// body: { to, product, updatedBy, change: { type: 'key'|'value', rowKeyColumn, rowKey, column, before, after } }
router.post("/notify-update", async (req, res) => {
  try {
    const { to, product, updatedBy, change } = req.body || {};
    const recipient = to || process.env.NOTIFY_TO || "santosh.kumar@ideaforgetech.com";
    if (!recipient) return res.status(400).json({ error: "Missing recipient email" });

    const smtpHost = process.env.SMTP_HOST;
    const smtpPort = Number(process.env.SMTP_PORT || 587);
    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS;

    // Support ethereal fallback if no SMTP configured (dev only)
    let transporter;
    if (smtpHost && smtpUser && smtpPass) {
      transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpPort === 465,
        auth: { user: smtpUser, pass: smtpPass },
      });
    } else {
      const testAccount = await nodemailer.createTestAccount();
      transporter = nodemailer.createTransport({
        host: testAccount.smtp.host,
        port: testAccount.smtp.port,
        secure: testAccount.smtp.secure,
        auth: { user: testAccount.user, pass: testAccount.pass },
      });
    }

    const subject = `Product specs updated${product ? ` - ${product}` : ""}`;
    const lines = [];
    lines.push(`Product: ${product || "N/A"}`);
    lines.push(`Updated by: ${updatedBy || "Unknown"}`);
    if (change) {
      lines.push(`Type: ${change.type || "N/A"}`);
      lines.push(`Row key column: ${change.rowKeyColumn || "N/A"}`);
      lines.push(`Row key: ${change.rowKey || "N/A"}`);
      lines.push(`Column: ${change.column || "N/A"}`);
      lines.push(`Before: ${change.before ?? ""}`);
      lines.push(`After: ${change.after ?? ""}`);
    }
    const text = lines.join("\n");
    const html = `<div style="font-family:Arial,sans-serif;line-height:1.5">
      <h2 style="margin:0 0 8px">Product specs updated ${product ? `- ${product}` : ""}</h2>
      <p><strong>Updated by:</strong> ${updatedBy || "Unknown"}</p>
      <table cellpadding="6" cellspacing="0" border="1" style="border-collapse:collapse">
        <tr><td><strong>Type</strong></td><td>${(change && change.type) || "N/A"}</td></tr>
        <tr><td><strong>Row key column</strong></td><td>${(change && change.rowKeyColumn) || "N/A"}</td></tr>
        <tr><td><strong>Row key</strong></td><td>${(change && change.rowKey) || "N/A"}</td></tr>
        <tr><td><strong>Column</strong></td><td>${(change && change.column) || "N/A"}</td></tr>
        <tr><td><strong>Before</strong></td><td>${(change && (change.before ?? ""))}</td></tr>
        <tr><td><strong>After</strong></td><td>${(change && (change.after ?? ""))}</td></tr>
      </table>
    </div>`;

    const info = await transporter.sendMail({
      from: process.env.SMTP_FROM || smtpUser || 'no-reply@example.com',
      to: recipient,
      subject,
      text,
      html,
    });

    const previewUrl = nodemailer.getTestMessageUrl(info);
    res.json({ ok: true, messageId: info.messageId, previewUrl });
  } catch (err) {
    console.error("Failed to send update email:", err);
    res.status(500).json({ error: "Failed to send email", details: err.message });
  }
});

