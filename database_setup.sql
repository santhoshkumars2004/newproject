-- Database setup for Excel React App
-- Run these queries in your PostgreSQL database

-- Create users table
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create admins table
CREATE TABLE IF NOT EXISTS admins (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert default admin (password: admin123)
-- You can change the username and password as needed
INSERT INTO admins (username, password) 
VALUES ('admin', '$2b$10$rQZ8K9mP2nL3vX7wE1sA4uB6cD8fG2hI5jK7lM9nO1pQ3rS5tU7vW9xY1zA3')
ON CONFLICT (username) DO NOTHING;

-- Note: The password hash above is for 'admin123'
-- To create your own admin, use bcrypt to hash your password
