const bcrypt = require('bcrypt');
const pool = require('./db');

async function createAdmin() {
  try {
    // Get username and password from command line arguments or use defaults
    const username = process.argv[2] || 'admin';
    const password = process.argv[3] || 'admin123';
    
    console.log('Creating admin with:');
    console.log('Username:', username);
    console.log('Password:', password);
    
    // Check if admin already exists
    const existingAdmin = await pool.query('SELECT id FROM admins WHERE username = $1', [username]);
    if (existingAdmin.rows.length > 0) {
      console.log('❌ Admin with username "' + username + '" already exists!');
      console.log('Use fix-admin-password.js to update the password instead.');
      return;
    }
    
    // Generate bcrypt hash
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Insert new admin
    const result = await pool.query(
      'INSERT INTO admins (username, password) VALUES ($1, $2) RETURNING id, username',
      [username, hashedPassword]
    );
    
    console.log('✅ Admin created successfully!');
    console.log('Admin ID:', result.rows[0].id);
    console.log('Username:', result.rows[0].username);
    
    // Test the login
    console.log('\nTesting login...');
    const testResult = await pool.query('SELECT * FROM admins WHERE username = $1', [username]);
    const admin = testResult.rows[0];
    
    const isValid = await bcrypt.compare(password, admin.password);
    console.log('Login test result:', isValid ? '✅ SUCCESS' : '❌ FAILED');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await pool.end();
  }
}

// Usage: node create-admin.js [username] [password]
// Example: node create-admin.js myadmin mypassword123
createAdmin();
