const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const pool = require("./db");

const router = express.Router();

// JWT auth middleware
function authenticateToken(req, res, next) {
  const authHeader = req.headers["authorization"] || "";
  const parts = authHeader.split(" ");
  const token = parts.length === 2 ? parts[1] : null;
  if (!token) return res.status(401).json({ error: "Missing token" });
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = payload; // { id, role }
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}

// USER REGISTER
router.post("/register/user", async (req, res) => {
  const { username, password } = req.body;
  
  // Validate input
  if (!username || !password) {
    return res.status(400).json({ error: "Username and password are required" });
  }
  
  if (username.length < 3) {
    return res.status(400).json({ error: "Username must be at least 3 characters long" });
  }
  
  if (password.length < 6) {
    return res.status(400).json({ error: "Password must be at least 6 characters long" });
  }
  
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const result = await pool.query(
      "INSERT INTO users (username, password) VALUES ($1, $2) RETURNING *",
      [username, hashedPassword]
    );
    res.json({ message: "User registered successfully", user: result.rows[0] });
  } catch (err) {
    console.error("Registration error:", err);
    
    // Check for specific database errors
    if (err.code === '23505') { // Unique constraint violation
      res.status(400).json({ error: "Username already exists. Please choose a different username." });
    } else if (err.code === '23502') { // Not null violation
      res.status(400).json({ error: "Missing required fields" });
    } else {
      res.status(500).json({ error: "Registration failed. Please try again." });
    }
  }
});

// ADMIN REGISTER
router.post("/register/admin", async (req, res) => {
  const { username, password } = req.body;
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const result = await pool.query(
      "INSERT INTO admins (username, password) VALUES ($1, $2) RETURNING *",
      [username, hashedPassword]
    );
    res.json({ message: "Admin registered successfully", admin: result.rows[0] });
  } catch (err) {
    res.status(400).json({ error: "Admin already exists or invalid data" });
  }
});

// USER LOGIN
router.post("/login/user", async (req, res) => {
  const { username, password } = req.body;
  try {
    const result = await pool.query("SELECT * FROM users WHERE username=$1", [username]);
    if (result.rows.length === 0) return res.status(401).json({ error: "User not found" });

    const user = result.rows[0];
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ error: "Invalid password" });

    const token = jwt.sign({ id: user.id, role: "user" }, process.env.JWT_SECRET, { expiresIn: "1h" });

    res.json({ message: "User login successful", token, role: "user" });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// ADMIN LOGIN
router.post("/login/admin", async (req, res) => {
  const { username, password } = req.body;
  try {
    const result = await pool.query("SELECT * FROM admins WHERE username=$1", [username]);
    if (result.rows.length === 0) return res.status(401).json({ error: "Admin not found" });

    const admin = result.rows[0];
    const valid = await bcrypt.compare(password, admin.password);
    if (!valid) return res.status(401).json({ error: "Invalid password" });

    const token = jwt.sign({ id: admin.id, role: "admin" }, process.env.JWT_SECRET, { expiresIn: "1h" });

    res.json({ message: "Admin login successful", token, role: "admin" });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// Verify current token and cross-check against DB
router.get("/verify", authenticateToken, async (req, res) => {
  try {
    const isAdmin = req.user.role === "admin";
    const table = isAdmin ? "admins" : "users";
    const result = await pool.query(`SELECT id, username FROM ${table} WHERE id = $1`, [req.user.id]);
    if (result.rows.length === 0) {
      return res.status(401).json({ error: "Account not found" });
    }
    return res.json({ id: result.rows[0].id, username: result.rows[0].username, role: req.user.role });
  } catch (err) {
    return res.status(500).json({ error: "Verification failed" });
  }
});

// Stateless logout endpoint (optional). Clients should clear tokens.
router.post("/logout", (req, res) => {
  return res.json({ ok: true });
});

// Test endpoint to check database connection and user table
router.get("/test-db", async (req, res) => {
  try {
    // Test basic connection
    const connectionTest = await pool.query("SELECT 1 as test");
    
    // Check if users table exists and get its structure
    const tableInfo = await pool.query(`
      SELECT column_name, data_type, is_nullable 
      FROM information_schema.columns 
      WHERE table_name = 'users' 
      ORDER BY ordinal_position
    `);
    
    // Get user count
    const userCount = await pool.query("SELECT COUNT(*) as count FROM users");
    
    res.json({
      connection: "OK",
      tableExists: tableInfo.rows.length > 0,
      tableStructure: tableInfo.rows,
      userCount: userCount.rows[0].count
    });
  } catch (err) {
    console.error("Database test error:", err);
    res.status(500).json({ 
      error: "Database connection failed", 
      details: err.message 
    });
  }
});

module.exports = router;
