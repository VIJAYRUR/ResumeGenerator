-- =====================================================
-- Resume Generator - Database Initialization Script
-- AWS RDS PostgreSQL Database Schema
-- =====================================================

-- Drop existing tables if they exist (use with caution in production)
-- DROP TABLE IF EXISTS resume_templates CASCADE;
-- DROP TABLE IF EXISTS user_sessions CASCADE;
-- DROP TABLE IF EXISTS users CASCADE;

-- =====================================================
-- Create Users Table
-- =====================================================
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(100) UNIQUE NOT NULL,
    firstname VARCHAR(100) NOT NULL,
    lastname VARCHAR(100) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    email VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN DEFAULT true
);

-- Create index on username for faster lookups
CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- =====================================================
-- Create Resume Templates Table
-- =====================================================
CREATE TABLE IF NOT EXISTS resume_templates (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    template_markdown TEXT NOT NULL,
    custom_instructions TEXT,
    template_name VARCHAR(255) DEFAULT 'Default Template',
    is_default BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Create index on user_id for faster lookups
CREATE INDEX IF NOT EXISTS idx_resume_templates_user_id ON resume_templates(user_id);
CREATE INDEX IF NOT EXISTS idx_resume_templates_default ON resume_templates(user_id, is_default);

-- =====================================================
-- Create User Sessions Table
-- This table will be managed by connect-pg-simple
-- =====================================================
CREATE TABLE IF NOT EXISTS user_sessions (
    sid VARCHAR NOT NULL COLLATE "default",
    sess JSON NOT NULL,
    expire TIMESTAMP(6) NOT NULL,
    CONSTRAINT session_pkey PRIMARY KEY (sid)
);

-- Create index on expire for session cleanup
CREATE INDEX IF NOT EXISTS idx_user_sessions_expire ON user_sessions(expire);

-- =====================================================
-- Create Generated Resumes History Table (Optional - for tracking)
-- =====================================================
CREATE TABLE IF NOT EXISTS generated_resumes (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    company_name VARCHAR(255),
    job_description TEXT,
    resume_json JSONB,
    resume_markdown TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_user_resumes FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_generated_resumes_user_id ON generated_resumes(user_id);
CREATE INDEX IF NOT EXISTS idx_generated_resumes_created_at ON generated_resumes(created_at);
CREATE INDEX IF NOT EXISTS idx_generated_resumes_company ON generated_resumes(company_name);

-- =====================================================
-- Create Updated At Trigger Function
-- =====================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply trigger to users table
DROP TRIGGER IF EXISTS update_users_updated_at ON users;
CREATE TRIGGER update_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Apply trigger to resume_templates table
DROP TRIGGER IF EXISTS update_resume_templates_updated_at ON resume_templates;
CREATE TRIGGER update_resume_templates_updated_at
    BEFORE UPDATE ON resume_templates
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- Insert Sample Data (Optional - for testing)
-- =====================================================

-- Sample user (password: 'password123' - hashed with bcrypt)
-- You should change this password immediately
-- INSERT INTO users (username, firstname, lastname, password_hash, email)
-- VALUES (
--     'testuser',
--     'Test',
--     'User',
--     '$2b$10$rKJ8YZ0YhGvXq0YZqGqG9eKJ8YZ0YhGvXq0YZqGqG9eKJ8YZ0YhG',
--     'test@example.com'
-- );

-- Sample resume template
-- INSERT INTO resume_templates (user_id, template_markdown, custom_instructions, template_name, is_default)
-- VALUES (
--     1,
--     'Your Name - Your Title
-- phone | email | location

-- PROFESSIONAL SUMMARY
-- Your professional summary here...

-- TECHNICAL SKILLS
-- **Languages**: List your languages
-- **Tools**: List your tools

-- WORK EXPERIENCE
-- **Your Role** @ Company Name | Start Date – End Date
-- - Achievement 1
-- - Achievement 2

-- EDUCATION
-- **Degree** - University Name | Graduation Date',
--     'Custom instructions for AI resume generation...',
--     'Software Engineer Template',
--     true
-- );

-- =====================================================
-- Grants and Permissions (if needed)
-- =====================================================
-- GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO your_db_user;
-- GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO your_db_user;

-- =====================================================
-- Database Information
-- =====================================================
SELECT 'Database schema initialized successfully!' AS status;
SELECT
    schemaname,
    tablename,
    tableowner
FROM pg_tables
WHERE schemaname = 'public';
