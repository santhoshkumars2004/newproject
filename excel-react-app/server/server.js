// const express = require("express");
// const cors = require("cors");
// const XLSX = require("xlsx");
// const path = require("path");
// const fs = require("fs");

// const app = express();
// app.use(cors());
// app.use(express.json()); // to parse JSON bodies

// // Absolute path to your Excel file
// const filePath = path.join(__dirname, "product_data.xlsx");

// // Helper: read Excel -> JSON
// function readExcelAsJson() {
//   const workbook = XLSX.readFile(filePath);
//   const sheetName = workbook.SheetNames[0];
//   const data = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], { defval: "" });
//   return { workbook, sheetName, data };
// }

// // Helper: write JSON -> Excel (overwrites the sheet)
// function writeJsonToExcel(json, workbook, sheetName) {
//   const newSheet = XLSX.utils.json_to_sheet(json);
//   workbook.Sheets[sheetName] = newSheet;
//   XLSX.writeFile(workbook, filePath);
// }

// // GET: latest data
// app.get("/api/data", (req, res) => {
//   try {
//     const { data } = readExcelAsJson();
//     res.json(data);
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: "Failed to read Excel" });
//   }
// });

// // POST: append a new row (expects a JSON object whose keys match the headers)
// app.post("/api/data", (req, res) => {
//   try {
//     const newRow = req.body;
//     const { workbook, sheetName, data } = readExcelAsJson();

//     // Optional: auto-generate an ID if there’s an "ID" column
//     if (data.length && data[0].hasOwnProperty("ID") && !newRow.ID) {
//       const maxId = data.reduce((m, r) => Math.max(m, Number(r.ID || 0)), 0);
//       newRow.ID = maxId + 1;
//     }

//     data.push(newRow);
//     writeJsonToExcel(data, workbook, sheetName);

//     res.status(201).json({ ok: true, row: newRow });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: "Failed to write to Excel" });
//   }
// });

// const PORT = 5000;
// app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));

const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json()); // Parse JSON bodies

// Import auth routes (register/login)
const authRoutes = require("./auth");
const specsRoutes = require("./specs");

// Mount routes
app.use("/api/auth", authRoutes);
app.use("/api/specs", specsRoutes);

// Temporary stub to keep legacy clients from breaking while Excel is removed
app.get("/api/excel/data", (req, res) => {
  res.json([]);
});

// Health check route
app.get("/", (req, res) => {
  res.send("✅ API is running...");
});

// Server listen
const PORT = process.env.PORT || 5000;
app.listen(PORT,"0.0.0.0", () => console.log(`🚀 Server running at http://0.0.0.0:${PORT}`));
