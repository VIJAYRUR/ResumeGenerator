/**
 * Create User Script
 *
 * Utility script to create users in the database
 *
 * Usage:
 *   node create-user.js
 */

import dotenv from "dotenv";
import pg from "pg";
import bcrypt from "bcrypt";
import readline from "readline";

dotenv.config();

const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false // Accept self-signed certs from AWS RDS
  }
});

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(query) {
  return new Promise(resolve => {
    rl.question(query, resolve);
  });
}

async function createUser() {
  console.log("╔════════════════════════════════════════════╗");
  console.log("║       Create User - Resume Generator       ║");
  console.log("╚════════════════════════════════════════════╝\n");

  try {
    // Test connection
    await pool.query("SELECT 1");
    console.log("✅ Database connection successful\n");

    // Collect user information
    const username = await question("Username: ");
    if (!username || username.trim().length < 3) {
      console.error("❌ Username must be at least 3 characters");
      rl.close();
      process.exit(1);
    }

    // Check if username exists
    const existingUser = await pool.query(
      "SELECT id FROM users WHERE username = $1",
      [username.trim()]
    );

    if (existingUser.rows.length > 0) {
      console.error("❌ Username already exists");
      rl.close();
      await pool.end();
      process.exit(1);
    }

    const firstname = await question("First Name: ");
    const lastname = await question("Last Name: ");
    const email = await question("Email (optional): ");

    // Hidden password input (basic implementation)
    console.log("Password (min 6 chars):");
    const password = await question("> ");

    if (!password || password.length < 6) {
      console.error("❌ Password must be at least 6 characters");
      rl.close();
      await pool.end();
      process.exit(1);
    }

    console.log("\n🔐 Hashing password...");
    const passwordHash = await bcrypt.hash(password, 10);

    console.log("💾 Creating user...");
    const result = await pool.query(
      `INSERT INTO users (username, firstname, lastname, password_hash, email, created_at)
       VALUES ($1, $2, $3, $4, $5, NOW())
       RETURNING id, username, firstname, lastname, email, created_at`,
      [
        username.trim(),
        firstname.trim() || "User",
        lastname.trim() || "User",
        passwordHash,
        email.trim() || null
      ]
    );

    const user = result.rows[0];

    console.log("\n╔════════════════════════════════════════════╗");
    console.log("║       ✅ User Created Successfully!       ║");
    console.log("╚════════════════════════════════════════════╝\n");

    console.log("📋 User Details:");
    console.log(`   ID:         ${user.id}`);
    console.log(`   Username:   ${user.username}`);
    console.log(`   Name:       ${user.firstname} ${user.lastname}`);
    console.log(`   Email:      ${user.email || 'N/A'}`);
    console.log(`   Created:    ${user.created_at}`);

    // Ask if user wants to create a default resume template
    console.log("\n");
    const createTemplate = await question("Create default resume template for this user? (yes/no): ");

    if (createTemplate.toLowerCase() === 'yes' || createTemplate.toLowerCase() === 'y') {
      await createDefaultTemplate(user.id, `${user.firstname} ${user.lastname}`);
    }

    console.log("\n🎉 Setup complete! You can now log in with:");
    console.log(`   Username: ${user.username}`);
    console.log(`   Password: ********\n`);

  } catch (err) {
    console.error("\n❌ Error creating user:", err.message);
    console.error(err);
  } finally {
    rl.close();
    await pool.end();
  }
}

async function createDefaultTemplate(userId, userName) {
  console.log("\n📝 Creating default resume template...");

  const defaultMarkdown = `${userName} - Your Title
phone | email | location

PROFESSIONAL SUMMARY
Accomplished professional with X+ years of experience in [your field]. Proven track record of [key achievement]. Skilled in [key skills].

TECHNICAL SKILLS
**Languages**: Python, JavaScript, Java, C++
**Frameworks**: React, Node.js, Django, Spring Boot
**Tools**: Git, Docker, Kubernetes, AWS, CI/CD
**Databases**: PostgreSQL, MongoDB, Redis

WORK EXPERIENCE
**Senior Software Engineer** @ Current Company | Jan 2022 – Present
- Led development of [project] resulting in [measurable impact]
- Architected and implemented [system] improving [metric] by X%
- Mentored team of X engineers in [technology/practice]
- Collaborated with cross-functional teams to deliver [outcome]

**Software Engineer** @ Previous Company | Jun 2019 – Dec 2021
- Developed and maintained [application/system] serving X users
- Optimized [process] reducing [metric] by X%
- Implemented [feature] increasing [metric] by X%
- Participated in code reviews and technical design discussions

EDUCATION
**Bachelor of Science in Computer Science** - University Name | 2019
- GPA: 3.8/4.0
- Relevant Coursework: Data Structures, Algorithms, Software Engineering

PROJECTS
**Project Name** - Description of project
- Built [technology] application with [features]
- Technologies: [tech stack]

CERTIFICATIONS
- AWS Certified Solutions Architect
- Certified Kubernetes Administrator`;

  const customInstructions = `You are a senior technical resume writer and ATS optimization expert.

CRITICAL INSTRUCTIONS:
1. Return ONLY valid JSON (no markdown, no code fences, no commentary)
2. DO NOT include "**" anywhere in JSON output
3. Bold text MUST use inline segments: {"t":"text","b":true}
4. Follow the exact schema provided

RESUME OPTIMIZATION RULES:
- Analyze job description to identify key requirements and keywords
- Match candidate's experience to job requirements
- Quantify achievements with metrics where possible
- Use action verbs (Led, Developed, Architected, Implemented, etc.)
- Optimize for ATS (Applicant Tracking Systems)
- Keep bullet points concise (1-2 lines)
- Prioritize most relevant experience
- Mirror job description language when appropriate
- Ensure consistent formatting throughout

TECHNICAL RESUME BEST PRACTICES:
- Lead with impact and results
- Include specific technologies mentioned in job description
- Highlight leadership and collaboration when relevant
- Show progression in responsibilities
- Keep to 1-2 pages maximum

SCHEMA:
{
  "header": {
    "name": "string",
    "title": "string (from job description)",
    "email": "string",
    "phone": "string",
    "location": "string"
  },
  "sections": [
    {
      "heading": "PROFESSIONAL SUMMARY",
      "type": "summary",
      "inline": [{"t":"text","b":false}, {"t":"bold text","b":true}]
    },
    {
      "heading": "TECHNICAL SKILLS",
      "type": "skills",
      "groups": [
        {"label":"Category","items":["skill1","skill2"]}
      ]
    },
    {
      "heading": "WORK EXPERIENCE",
      "type": "experience",
      "roles": [
        {
          "roleTitle": "string",
          "company": "string",
          "start": "string",
          "end": "string",
          "bullets": [{"inline":[{"t":"text","b":false}]}]
        }
      ]
    },
    {
      "heading": "EDUCATION",
      "type": "education",
      "items": [{"inline":[{"t":"text","b":false}]}]
    }
  ]
}`;

  try {
    await pool.query(
      `INSERT INTO resume_templates (user_id, template_markdown, custom_instructions, template_name, is_default)
       VALUES ($1, $2, $3, $4, true)`,
      [userId, defaultMarkdown, customInstructions, 'Professional Template']
    );

    console.log("✅ Default resume template created successfully");
  } catch (err) {
    console.error("❌ Error creating template:", err.message);
  }
}

// Run the script
createUser();
