# AWS RDS PostgreSQL Setup Guide

This guide will walk you through setting up AWS RDS PostgreSQL for your Resume Generator application.

## Prerequisites

- AWS Account with appropriate permissions
- AWS CLI installed and configured (optional but recommended)
- Node.js 18+ installed locally

## AWS Credentials Provided

```
Access Key ID: YOUR_AWS_ACCESS_KEY_ID
Secret Access Key: YOUR_AWS_SECRET_ACCESS_KEY
```

⚠️ **Security Note**: These credentials are stored in your `.env` file. Never commit this file to version control.

---

## Step 1: Create AWS RDS PostgreSQL Instance

### Option A: Using AWS Console (Recommended for beginners)

1. **Log in to AWS Console**
   - Go to https://console.aws.amazon.com/
   - Use your AWS credentials to log in

2. **Navigate to RDS**
   - Search for "RDS" in the AWS services search bar
   - Click on "RDS" to open the RDS Dashboard

3. **Create Database**
   - Click "Create database"
   - Choose **Standard create**

4. **Engine Options**
   - Select **PostgreSQL**
   - Version: PostgreSQL 15.x or later (recommended)

5. **Templates**
   - For development/testing: Select **Free tier** (if available)
   - For production: Select **Production** or **Dev/Test**

6. **Settings**
   ```
   DB instance identifier: resume-generator-db
   Master username: postgres
   Master password: <create-strong-password>
   Confirm password: <same-password>
   ```
   ⚠️ **Save these credentials!** You'll need them for the DATABASE_URL

7. **Instance Configuration**
   - For Free Tier: `db.t3.micro` or `db.t4g.micro`
   - For Production: `db.t3.medium` or higher

8. **Storage**
   - Storage type: General Purpose SSD (gp3)
   - Allocated storage: 20 GB (minimum for free tier)
   - Enable storage autoscaling: Yes
   - Maximum storage threshold: 100 GB

9. **Connectivity**
   - Virtual Private Cloud (VPC): Default VPC
   - Subnet group: Default
   - **Public access: Yes** (for external access)
     - ⚠️ Important: For production, use VPC and private subnets
   - VPC security group: Create new
     - Security group name: `resume-generator-sg`
   - Availability Zone: No preference

10. **Database Authentication**
    - Password authentication (default)

11. **Additional Configuration**
    - Initial database name: `resume_generator`
    - DB parameter group: default
    - Backup: Enable automatic backups
    - Backup retention period: 7 days
    - Encryption: Enable encryption (recommended)

12. **Click "Create database"**
    - Wait 5-10 minutes for the database to be created

### Option B: Using AWS CLI

```bash
aws rds create-db-instance \
    --db-instance-identifier resume-generator-db \
    --db-instance-class db.t3.micro \
    --engine postgres \
    --engine-version 15.5 \
    --master-username postgres \
    --master-user-password YOUR_SECURE_PASSWORD \
    --allocated-storage 20 \
    --publicly-accessible \
    --backup-retention-period 7 \
    --db-name resume_generator \
    --region us-east-1
```

---

## Step 2: Configure Security Group

Your RDS instance needs to allow incoming connections from your IP address.

### Using AWS Console:

1. **Go to RDS Dashboard**
   - Find your `resume-generator-db` instance
   - Click on it to view details

2. **Find Security Group**
   - Scroll to "Connectivity & security"
   - Click on the VPC security group link (e.g., `sg-xxxxx`)

3. **Edit Inbound Rules**
   - Click "Inbound rules" tab
   - Click "Edit inbound rules"
   - Click "Add rule"

4. **Add PostgreSQL Rule**
   ```
   Type: PostgreSQL
   Protocol: TCP
   Port: 5432
   Source: My IP (or Custom: 0.0.0.0/0 for any IP - less secure)
   Description: Resume Generator DB Access
   ```

5. **Save Rules**

### Using AWS CLI:

```bash
# Get your current IP
MY_IP=$(curl -s https://checkip.amazonaws.com)

# Add security group rule
aws ec2 authorize-security-group-ingress \
    --group-id sg-xxxxx \
    --protocol tcp \
    --port 5432 \
    --cidr ${MY_IP}/32
```

---

## Step 3: Get Database Endpoint

### Using AWS Console:

1. Go to RDS Dashboard
2. Click on your `resume-generator-db` instance
3. Find **Endpoint & port** section
4. Copy the **Endpoint** (e.g., `resume-generator-db.xxxxx.us-east-1.rds.amazonaws.com`)

### Using AWS CLI:

```bash
aws rds describe-db-instances \
    --db-instance-identifier resume-generator-db \
    --query 'DBInstances[0].Endpoint.Address' \
    --output text
```

---

## Step 4: Update .env File

Update your `.env` file with the RDS endpoint:

```env
# Replace these values with your actual RDS details
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@resume-generator-db.xxxxx.us-east-1.rds.amazonaws.com:5432/resume_generator

# AWS Credentials (already set)
AWS_ACCESS_KEY_ID=your-aws-access-key-id
AWS_SECRET_ACCESS_KEY=your-aws-secret-access-key
AWS_REGION=us-east-1

# Generate a strong session secret
SESSION_SECRET=$(openssl rand -hex 32)

# Your OpenAI API Key
OPENAI_API_KEY=your-openai-api-key-here

# Environment
NODE_ENV=production
PORT=5000
```

### DATABASE_URL Format:
```
postgresql://[username]:[password]@[endpoint]:[port]/[database_name]
```

Example:
```
postgresql://postgres:MySecurePass123!@resume-generator-db.abcdef.us-east-1.rds.amazonaws.com:5432/resume_generator
```

---

## Step 5: Install Dependencies

```bash
# Install all npm packages including AWS SDK
npm install

# Or if using yarn
yarn install
```

---

## Step 6: Initialize Database Schema

Run the database migration script to create all necessary tables:

```bash
# Run database migration
npm run migrate

# Or directly
node db-migrate.js
```

This will:
- ✅ Test database connection
- ✅ Create all tables (users, resume_templates, user_sessions, generated_resumes)
- ✅ Set up indexes and triggers
- ✅ Verify schema creation

**Expected Output:**
```
╔════════════════════════════════════════════╗
║  AWS RDS Database Migration Tool          ║
║  Resume Generator Application              ║
╚════════════════════════════════════════════╝

🔍 Testing database connection...
✅ Database connection successful!
📅 Server time: 2024-02-10 ...
📊 PostgreSQL version: PostgreSQL 15.x

🚀 Starting database migration...
✅ Database schema created successfully!

🔍 Verifying database tables...
📋 Existing tables:
  ✅  users
  ✅  resume_templates
  ✅  user_sessions
  ✅  generated_resumes

✅ All required tables exist!

📊 Database Statistics:
  users                → 0 rows
  resume_templates     → 0 rows
  user_sessions        → 0 rows
  generated_resumes    → 0 rows

╔════════════════════════════════════════════╗
║  ✅ Migration Completed Successfully!     ║
╚════════════════════════════════════════════╝
```

---

## Step 7: Start the Application

```bash
# Development mode
npm run dev

# Production mode
npm run prod

# Or simply
npm start
```

**Expected Output:**
```
╔════════════════════════════════════════════╗
║     Resume Generator API Server           ║
║     AWS RDS PostgreSQL Edition             ║
╚════════════════════════════════════════════╝

✅ New database client connected
✅ Database connection established successfully

✅ Server started successfully!

📍 Server running on:
   - Local:   http://localhost:5000
   - Network: http://0.0.0.0:5000

🌍 Environment: production
📊 Database: AWS RDS PostgreSQL
🔒 Session Store: PostgreSQL
🤖 AI Provider: OpenAI GPT-4
```

---

## Step 8: Create Your First User

You can create users programmatically or using a database client:

### Option A: Using psql (PostgreSQL CLI)

```bash
# Connect to RDS
psql "postgresql://postgres:YOUR_PASSWORD@resume-generator-db.xxxxx.us-east-1.rds.amazonaws.com:5432/resume_generator"

# Create user (password: 'password123' - change this!)
INSERT INTO users (username, firstname, lastname, password_hash, email)
VALUES (
    'admin',
    'Admin',
    'User',
    '$2b$10$rKJ8YZ0YhGvXq0YZqGqG9eH1Y5qZ5qZ5qZ5qZ5qZ5qZ5qZ5qZ5qZ',
    'admin@example.com'
);
```

### Option B: Using Application API

```bash
# Create user via API (you'll need to implement a signup endpoint)
# Or use the application frontend to register
```

---

## Step 9: Add Resume Template

```sql
-- Connect to database and run:
INSERT INTO resume_templates (user_id, template_markdown, custom_instructions, template_name, is_default)
VALUES (
    1,  -- user_id from previous step
    'Your Name - Your Title
phone | email | location

PROFESSIONAL SUMMARY
Your professional summary here...

TECHNICAL SKILLS
**Languages**: List your languages
**Tools**: List your tools

WORK EXPERIENCE
**Your Role** @ Company Name | Start Date – End Date
- Achievement 1
- Achievement 2

EDUCATION
**Degree** - University Name | Graduation Date',
    'You are a senior technical resume writer. Tailor the resume to match the job description. Highlight relevant skills and experience.',
    'Software Engineer Template',
    true
);
```

---

## Troubleshooting

### Connection Timeout

**Problem**: Database connection times out

**Solutions**:
1. Check security group allows your IP on port 5432
2. Verify RDS instance is "Available" status
3. Check if VPC allows outbound connections
4. Ensure your IP hasn't changed (if using "My IP" in security group)

### Authentication Failed

**Problem**: Password authentication failed

**Solutions**:
1. Double-check password in DATABASE_URL
2. Ensure no special characters are URL-encoded (use `encodeURIComponent()`)
3. Verify master username (usually `postgres`)
4. Try resetting RDS master password in AWS Console

### SSL/TLS Errors

**Problem**: SSL connection errors

**Solutions**:
1. Update `server.js` SSL configuration:
   ```javascript
   ssl: {
     rejectUnauthorized: false
   }
   ```
2. Download AWS RDS CA certificate
3. Set `rejectUnauthorized: true` with proper CA for production

### Port Already in Use

**Problem**: Port 5000 is already in use

**Solutions**:
1. Change PORT in `.env` file
2. Kill process using port: `lsof -ti:5000 | xargs kill -9`

---

## Cost Optimization

### Free Tier
- 750 hours/month of `db.t3.micro` or `db.t4g.micro`
- 20 GB of General Purpose (SSD) storage
- 20 GB of backup storage

### After Free Tier
- Consider using `db.t3.micro` for low-traffic apps (~$15/month)
- Set up CloudWatch alarms for cost monitoring
- Enable RDS instance scheduling (stop during non-business hours)

---

## Security Best Practices

1. **Never commit `.env` to version control**
   - Already in `.gitignore`

2. **Use strong passwords**
   - Minimum 16 characters
   - Mix of uppercase, lowercase, numbers, symbols

3. **Restrict security group**
   - Use specific IP ranges instead of 0.0.0.0/0
   - Update when your IP changes

4. **Enable encryption**
   - RDS encryption at rest
   - SSL/TLS for connections in production

5. **Regular backups**
   - Enable automated backups
   - Test restore procedures

6. **Rotate credentials**
   - Use AWS Secrets Manager for production
   - Rotate database passwords regularly

7. **Monitor access**
   - Enable CloudWatch logs
   - Set up CloudTrail for API calls

---

## Production Deployment Checklist

- [ ] RDS instance in private subnet (not publicly accessible)
- [ ] Application deployed in same VPC as RDS
- [ ] SSL/TLS enabled with proper certificates
- [ ] Secrets stored in AWS Secrets Manager
- [ ] CloudWatch alarms configured
- [ ] Automated backups enabled (7-30 days retention)
- [ ] Multi-AZ deployment for high availability
- [ ] Read replicas for read-heavy workloads
- [ ] Database parameter group optimized
- [ ] Connection pooling configured properly
- [ ] Monitoring and alerting set up
- [ ] Disaster recovery plan documented

---

## Next Steps

1. ✅ RDS instance created and configured
2. ✅ Application connected to AWS RDS
3. ✅ Database schema initialized
4. ✅ Application running successfully
5. 🔄 Create users and templates
6. 🔄 Test resume generation
7. 🔄 Deploy to production environment

---

## Support

If you encounter issues:
1. Check CloudWatch logs
2. Review RDS event logs in AWS Console
3. Verify all environment variables
4. Test database connection separately
5. Check security group rules

For application-specific issues, check the application logs:
```bash
npm start 2>&1 | tee app.log
```

---

## Useful Commands

```bash
# Test database connection
npm run db:test

# Run migration again (safe to run multiple times)
npm run migrate

# Start server in development mode with detailed logging
NODE_ENV=development npm start

# Check RDS instance status
aws rds describe-db-instances --db-instance-identifier resume-generator-db

# View RDS logs
aws rds describe-db-log-files --db-instance-identifier resume-generator-db
```

---

**🎉 Congratulations! Your Resume Generator is now running on AWS RDS PostgreSQL!**
