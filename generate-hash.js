// generate-hash.js
const bcrypt = require("bcrypt");

async function run() {
  const plainPassword = "admin123"; // change this if you want another password
  const hash = await bcrypt.hash(plainPassword, 10);
  console.log(`Plain password: ${plainPassword}`);
  console.log(`Hashed password: ${hash}`);
}

run().catch(err => {
  console.error("Error generating hash:", err);
});
