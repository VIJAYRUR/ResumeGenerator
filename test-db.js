/**
 * Database Connection Test Script
 *
 * Tests connectivity to AWS RDS PostgreSQL database
 *
 * Usage:
 *   node test-db.js
 */

import dotenv from "dotenv";
import pg from "pg";

dotenv.config();

const { Pool } = pg;

async function testDatabase() {
  console.log("╔════════════════════════════════════════════╗");
  console.log("║   Database Connection Test - AWS RDS       ║");
  console.log("╚════════════════════════════════════════════╝\n");

  console.log("📋 Configuration:");
  const dbUrl = process.env.DATABASE_URL;
  if (!dbUrl) {
    console.error("❌ DATABASE_URL not found in .env file");
    process.exit(1);
  }

  // Parse and display connection info (hide password)
  try {
    const url = new URL(dbUrl);
    console.log(`   Host:     ${url.hostname}`);
    console.log(`   Port:     ${url.port || 5432}`);
    console.log(`   Database: ${url.pathname.slice(1)}`);
    console.log(`   Username: ${url.username}`);
    console.log(`   Password: ${"*".repeat(url.password.length)}`);
    console.log(`   SSL:      Enabled (rejectUnauthorized: false)`);
  } catch (err) {
    console.error("❌ Invalid DATABASE_URL format");
    console.error("   Expected: postgresql://user:pass@host:port/dbname");
    process.exit(1);
  }

  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    min: 1,
    max: 3,
    connectionTimeoutMillis: 10000,
    ssl: {
      rejectUnauthorized: false
    }
  });

  let tests = {
    connection: false,
    version: false,
    tables: false,
    users: false,
    templates: false,
    sessions: false,
    resumes: false
  };

  try {
    // Test 1: Basic Connection
    console.log("\n🔍 Test 1: Basic Connection");
    const client = await pool.connect();
    console.log("✅ Connection established");
    tests.connection = true;

    // Test 2: Database Version
    console.log("\n🔍 Test 2: Database Version");
    const versionResult = await client.query("SELECT version()");
    const version = versionResult.rows[0].version;
    console.log(`✅ ${version.split(',')[0]}`);
    tests.version = true;

    // Test 3: Server Time
    console.log("\n🔍 Test 3: Server Time");
    const timeResult = await client.query("SELECT NOW() as server_time");
    console.log(`✅ Server Time: ${timeResult.rows[0].server_time}`);

    // Test 4: List Tables
    console.log("\n🔍 Test 4: Checking Tables");
    const tablesResult = await client.query(`
      SELECT tablename
      FROM pg_tables
      WHERE schemaname = 'public'
      ORDER BY tablename
    `);

    const tables = tablesResult.rows.map(r => r.tablename);
    tests.tables = tables.length > 0;

    if (tables.length === 0) {
      console.log("⚠️  No tables found - Run 'npm run migrate' to initialize database");
    } else {
      console.log("✅ Found tables:");
      tables.forEach(table => {
        console.log(`   - ${table}`);
      });
    }

    // Test 5: Check Users Table
    if (tables.includes('users')) {
      console.log("\n🔍 Test 5: Users Table");
      try {
        const usersResult = await client.query("SELECT COUNT(*) as count FROM users");
        const userCount = usersResult.rows[0].count;
        console.log(`✅ Users table exists (${userCount} users)`);
        tests.users = true;

        if (userCount > 0) {
          const recentUsers = await client.query(`
            SELECT username, firstname, lastname, created_at
            FROM users
            ORDER BY created_at DESC
            LIMIT 3
          `);
          console.log("   Recent users:");
          recentUsers.rows.forEach(u => {
            console.log(`   - ${u.username} (${u.firstname} ${u.lastname}) - ${u.created_at.toLocaleDateString()}`);
          });
        } else {
          console.log("   ℹ️  No users yet - Run 'node create-user.js' to create one");
        }
      } catch (err) {
        console.log("⚠️  Users table structure issue:", err.message);
      }
    }

    // Test 6: Check Resume Templates Table
    if (tables.includes('resume_templates')) {
      console.log("\n🔍 Test 6: Resume Templates Table");
      try {
        const templatesResult = await client.query("SELECT COUNT(*) as count FROM resume_templates");
        const templateCount = templatesResult.rows[0].count;
        console.log(`✅ Resume templates table exists (${templateCount} templates)`);
        tests.templates = true;

        if (templateCount > 0) {
          const templates = await client.query(`
            SELECT rt.template_name, u.username, rt.is_default, rt.created_at
            FROM resume_templates rt
            JOIN users u ON rt.user_id = u.id
            ORDER BY rt.created_at DESC
            LIMIT 3
          `);
          console.log("   Recent templates:");
          templates.rows.forEach(t => {
            console.log(`   - ${t.template_name} by ${t.username}${t.is_default ? ' (default)' : ''}`);
          });
        }
      } catch (err) {
        console.log("⚠️  Resume templates table issue:", err.message);
      }
    }

    // Test 7: Check Sessions Table
    if (tables.includes('user_sessions')) {
      console.log("\n🔍 Test 7: User Sessions Table");
      try {
        const sessionsResult = await client.query("SELECT COUNT(*) as count FROM user_sessions");
        const sessionCount = sessionsResult.rows[0].count;
        console.log(`✅ User sessions table exists (${sessionCount} active sessions)`);
        tests.sessions = true;
      } catch (err) {
        console.log("⚠️  User sessions table issue:", err.message);
      }
    }

    // Test 8: Check Generated Resumes Table
    if (tables.includes('generated_resumes')) {
      console.log("\n🔍 Test 8: Generated Resumes Table");
      try {
        const resumesResult = await client.query("SELECT COUNT(*) as count FROM generated_resumes");
        const resumeCount = resumesResult.rows[0].count;
        console.log(`✅ Generated resumes table exists (${resumeCount} resumes)`);
        tests.resumes = true;

        if (resumeCount > 0) {
          const resumes = await client.query(`
            SELECT company_name, created_at
            FROM generated_resumes
            ORDER BY created_at DESC
            LIMIT 3
          `);
          console.log("   Recent resumes:");
          resumes.rows.forEach(r => {
            console.log(`   - ${r.company_name || 'No company'} - ${r.created_at.toLocaleDateString()}`);
          });
        }
      } catch (err) {
        console.log("⚠️  Generated resumes table issue:", err.message);
      }
    }

    // Test 9: Write Test
    console.log("\n🔍 Test 9: Write Permission Test");
    try {
      await client.query("CREATE TEMP TABLE test_write (id SERIAL, data TEXT)");
      await client.query("INSERT INTO test_write (data) VALUES ('test')");
      await client.query("DROP TABLE test_write");
      console.log("✅ Write permissions verified");
    } catch (err) {
      console.log("❌ Write permission test failed:", err.message);
    }

    client.release();

    // Summary
    console.log("\n╔════════════════════════════════════════════╗");
    console.log("║           Test Summary                     ║");
    console.log("╚════════════════════════════════════════════╝\n");

    const allTests = Object.entries(tests);
    const passedTests = allTests.filter(([_, passed]) => passed).length;
    const totalTests = allTests.length;

    allTests.forEach(([name, passed]) => {
      console.log(`${passed ? '✅' : '❌'}  ${name.padEnd(20)} ${passed ? 'PASSED' : 'FAILED'}`);
    });

    console.log(`\n📊 Results: ${passedTests}/${totalTests} tests passed\n`);

    if (passedTests === totalTests) {
      console.log("🎉 All tests passed! Database is ready to use.");
      console.log("\n📝 Next steps:");
      console.log("   1. Create a user: node create-user.js");
      console.log("   2. Start the server: npm start");
      console.log("   3. Access application at http://localhost:5000\n");
    } else {
      console.log("⚠️  Some tests failed. Please check:");
      console.log("   1. DATABASE_URL is correct");
      console.log("   2. Run 'npm run migrate' if tables are missing");
      console.log("   3. Check AWS RDS security group settings");
      console.log("   4. Verify network connectivity to RDS\n");
    }

  } catch (err) {
    console.error("\n❌ Database test failed:", err.message);
    console.error("\n📝 Troubleshooting:");
    console.error("   1. Verify DATABASE_URL in .env file");
    console.error("   2. Check AWS RDS instance is running");
    console.error("   3. Verify security group allows your IP (port 5432)");
    console.error("   4. Test with: telnet <rds-endpoint> 5432");
    console.error("   5. Check RDS instance is publicly accessible\n");
    console.error("Full error:", err);
  } finally {
    await pool.end();
  }
}

// Run tests
testDatabase().catch(err => {
  console.error("Unexpected error:", err);
  process.exit(1);
});
