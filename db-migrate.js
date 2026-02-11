/**
 * Database Migration Script for AWS RDS PostgreSQL
 *
 * This script:
 * 1. Connects to AWS RDS PostgreSQL
 * 2. Creates all necessary tables and indexes
 * 3. Sets up triggers and functions
 * 4. Optionally seeds sample data
 *
 * Usage:
 *   node db-migrate.js
 *
 * Prerequisites:
 *   - .env file configured with DATABASE_URL
 *   - RDS PostgreSQL instance created and accessible
 */

import dotenv from "dotenv";
import pg from "pg";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const { Pool } = pg;

// Enhanced connection configuration
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  min: parseInt(process.env.DB_POOL_MIN || "2"),
  max: parseInt(process.env.DB_POOL_MAX || "10"),
  connectionTimeoutMillis: parseInt(process.env.DB_CONNECTION_TIMEOUT || "30000"),
  idleTimeoutMillis: parseInt(process.env.DB_IDLE_TIMEOUT || "30000"),
  statement_timeout: parseInt(process.env.DB_STATEMENT_TIMEOUT || "60000"),
  // AWS RDS requires SSL
  ssl: {
    rejectUnauthorized: false // Accept self-signed certs from AWS RDS
  }
});

// Handle pool errors
pool.on("error", (err) => {
  console.error("❌ Unexpected database error:", err);
  process.exit(-1);
});

async function testConnection() {
  console.log("🔍 Testing database connection...");

  try {
    const client = await pool.connect();
    const result = await client.query("SELECT NOW(), version() as db_version");
    console.log("✅ Database connection successful!");
    console.log(`📅 Server time: ${result.rows[0].now}`);
    console.log(`📊 PostgreSQL version: ${result.rows[0].db_version.split(',')[0]}`);
    client.release();
    return true;
  } catch (err) {
    console.error("❌ Database connection failed:", err.message);
    console.error("\n📝 Troubleshooting tips:");
    console.error("  1. Verify DATABASE_URL in .env file");
    console.error("  2. Ensure RDS instance is running");
    console.error("  3. Check security group allows your IP");
    console.error("  4. Verify database credentials are correct");
    return false;
  }
}

async function runMigration() {
  console.log("\n🚀 Starting database migration...");

  const sqlFilePath = path.join(__dirname, "db-init.sql");

  if (!fs.existsSync(sqlFilePath)) {
    console.error("❌ db-init.sql file not found!");
    return false;
  }

  const sql = fs.readFileSync(sqlFilePath, "utf-8");

  try {
    await pool.query(sql);
    console.log("✅ Database schema created successfully!");
    return true;
  } catch (err) {
    console.error("❌ Migration failed:", err.message);
    console.error(err);
    return false;
  }
}

async function verifyTables() {
  console.log("\n🔍 Verifying database tables...");

  const expectedTables = [
    "users",
    "resume_templates",
    "user_sessions",
    "generated_resumes"
  ];

  try {
    const result = await pool.query(`
      SELECT tablename
      FROM pg_tables
      WHERE schemaname = 'public'
      ORDER BY tablename
    `);

    const existingTables = result.rows.map(row => row.tablename);

    console.log("📋 Existing tables:");
    existingTables.forEach(table => {
      const exists = expectedTables.includes(table);
      console.log(`  ${exists ? '✅' : '⚠️'}  ${table}`);
    });

    const allTablesExist = expectedTables.every(table =>
      existingTables.includes(table)
    );

    if (allTablesExist) {
      console.log("\n✅ All required tables exist!");
    } else {
      const missing = expectedTables.filter(table =>
        !existingTables.includes(table)
      );
      console.log("\n⚠️  Missing tables:", missing.join(", "));
    }

    return allTablesExist;
  } catch (err) {
    console.error("❌ Table verification failed:", err.message);
    return false;
  }
}

async function showTableStats() {
  console.log("\n📊 Database Statistics:");

  try {
    const tables = ["users", "resume_templates", "user_sessions", "generated_resumes"];

    for (const table of tables) {
      try {
        const result = await pool.query(`SELECT COUNT(*) as count FROM ${table}`);
        const count = result.rows[0].count;
        console.log(`  ${table.padEnd(20)} → ${count} rows`);
      } catch (err) {
        console.log(`  ${table.padEnd(20)} → Table not found or error`);
      }
    }
  } catch (err) {
    console.error("❌ Could not fetch table statistics:", err.message);
  }
}

async function main() {
  console.log("╔════════════════════════════════════════════╗");
  console.log("║  AWS RDS Database Migration Tool          ║");
  console.log("║  Resume Generator Application              ║");
  console.log("╚════════════════════════════════════════════╝\n");

  // Step 1: Test connection
  const connected = await testConnection();
  if (!connected) {
    console.log("\n❌ Migration aborted due to connection failure");
    await pool.end();
    process.exit(1);
  }

  // Step 2: Run migration
  const migrated = await runMigration();
  if (!migrated) {
    console.log("\n❌ Migration failed");
    await pool.end();
    process.exit(1);
  }

  // Step 3: Verify tables
  await verifyTables();

  // Step 4: Show statistics
  await showTableStats();

  console.log("\n╔════════════════════════════════════════════╗");
  console.log("║  ✅ Migration Completed Successfully!     ║");
  console.log("╚════════════════════════════════════════════╝");
  console.log("\n📝 Next steps:");
  console.log("  1. Review the database schema");
  console.log("  2. Create your first user");
  console.log("  3. Add resume templates");
  console.log("  4. Start the application: node server.js\n");

  await pool.end();
  process.exit(0);
}

// Handle graceful shutdown
process.on("SIGINT", async () => {
  console.log("\n\n⚠️  Shutting down gracefully...");
  await pool.end();
  process.exit(0);
});

process.on("SIGTERM", async () => {
  console.log("\n\n⚠️  Shutting down gracefully...");
  await pool.end();
  process.exit(0);
});

// Run migration
main().catch(async (err) => {
  console.error("\n❌ Unexpected error:", err);
  await pool.end();
  process.exit(1);
});
