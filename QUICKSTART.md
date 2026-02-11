# Quick Start Guide - AWS RDS Migration

Get your Resume Generator running on AWS RDS PostgreSQL in minutes!

---

## ⚡ Super Quick Start (For the Impatient)

```bash
# 1. Install dependencies
npm install

# 2. Configure .env (edit with your RDS details)
# DATABASE_URL=postgresql://postgres:password@your-rds-endpoint:5432/resume_generator
# AWS credentials are already set in .env

# 3. Initialize database
npm run migrate

# 4. Create first user
npm run db:create-user

# 5. Start application
npm start
```

Visit: `http://localhost:5000`

---

## 📋 Step-by-Step Guide

### Step 1: Create AWS RDS PostgreSQL Instance (10 minutes)

**Via AWS Console:**

1. Go to https://console.aws.amazon.com/rds
2. Click "Create database"
3. Choose **PostgreSQL** (version 15+)
4. Select **Free tier** template
5. Settings:
   - DB identifier: `resume-generator-db`
   - Username: `postgres`
   - Password: Create strong password
6. Enable **Public access**
7. Database name: `resume_generator`
8. Click "Create database"
9. Wait 5-10 minutes

### Step 2: Configure Security Group (2 minutes)

1. Go to your RDS instance
2. Click the security group link
3. Edit inbound rules
4. Add rule:
   - Type: **PostgreSQL**
   - Source: **My IP**
5. Save rules

### Step 3: Get Database Endpoint (1 minute)

1. Go to RDS instance details
2. Copy the **Endpoint** URL
3. It looks like: `resume-generator-db.xxxxx.us-east-1.rds.amazonaws.com`

### Step 4: Install Dependencies (2 minutes)

```bash
npm install
```

### Step 5: Configure .env File (2 minutes)

Your `.env` file already has AWS credentials set. Just update the DATABASE_URL:

```env
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@YOUR_RDS_ENDPOINT:5432/resume_generator
```

Replace:
- `YOUR_PASSWORD` with your RDS master password
- `YOUR_RDS_ENDPOINT` with your RDS endpoint URL

Example:
```env
DATABASE_URL=postgresql://postgres:MyPass123!@resume-generator-db.abcd.us-east-1.rds.amazonaws.com:5432/resume_generator
```

Also set your OpenAI API key:
```env
OPENAI_API_KEY=sk-your-openai-api-key-here
```

### Step 6: Test Connection (1 minute)

```bash
npm run db:test
```

**Expected output:**
```
✅ Database connection successful
✅ PostgreSQL version: PostgreSQL 15.x
```

If it fails, check:
- DATABASE_URL is correct
- RDS instance is running
- Security group allows your IP

### Step 7: Initialize Database (1 minute)

```bash
npm run migrate
```

**Expected output:**
```
✅ Database schema created successfully!
✅ All required tables exist!
```

Creates these tables:
- `users` - User accounts
- `resume_templates` - Resume templates
- `user_sessions` - Session data
- `generated_resumes` - Resume history

### Step 8: Create Your First User (2 minutes)

```bash
npm run db:create-user
```

Follow the prompts:
```
Username: john_doe
First Name: John
Last Name: Doe
Email: john@example.com
Password: ******** (min 6 characters)
Create default resume template? yes
```

### Step 9: Start the Application (1 minute)

```bash
npm start
```

**Expected output:**
```
✅ Server started successfully!
📍 Server running on:
   - Local:   http://localhost:5000
🌍 Environment: development
📊 Database: AWS RDS PostgreSQL
```

### Step 10: Test the Application (2 minutes)

1. Open browser: `http://localhost:5000`
2. You'll be redirected to login page
3. Login with your credentials
4. You'll see the resume generator interface

**Test Resume Generation:**

1. Paste a job description or URL
2. Click "Generate Resume"
3. Wait 10-30 seconds (AI processing)
4. Download as PDF or DOCX
5. Open the file and verify content

---

## 🎉 Success!

Your Resume Generator is now running on AWS RDS PostgreSQL!

**What you've accomplished:**
- ✅ AWS RDS PostgreSQL database created
- ✅ Database schema initialized
- ✅ User account created
- ✅ Application connected to AWS
- ✅ Resume generation working

---

## 🔧 Useful Commands

```bash
# Test database connection
npm run db:test

# Create new user
npm run db:create-user

# Start application (development)
npm run dev

# Start application (production)
npm run prod

# Re-run migration (safe, idempotent)
npm run migrate

# Complete setup (install + migrate + create user)
npm run setup
```

---

## 📊 Application Features

### For Users:
- **AI Resume Generation**: Tailored to job descriptions
- **Multiple Formats**: PDF and DOCX export
- **URL Extraction**: Paste job posting URL
- **Template Management**: Save multiple resume versions
- **Session Persistence**: Stay logged in

### Technical:
- **AWS RDS PostgreSQL**: Managed database
- **OpenAI GPT-4**: AI-powered content
- **Express.js**: Fast, minimal backend
- **Session Management**: Secure authentication
- **Cloud-Ready**: Designed for AWS deployment

---

## 🚨 Troubleshooting

### Connection Timeout

**Error:** `Error: connect ETIMEDOUT`

**Fix:**
1. Check RDS security group allows your IP on port 5432
2. Verify RDS is publicly accessible
3. Test: `telnet your-rds-endpoint 5432`

### Authentication Failed

**Error:** `password authentication failed`

**Fix:**
1. Verify DATABASE_URL password is correct
2. Check no special characters need URL encoding
3. Ensure RDS master password is what you think it is

### Table Does Not Exist

**Error:** `relation "users" does not exist`

**Fix:**
1. Run: `npm run migrate`
2. Verify migration completed successfully
3. Run: `npm run db:test` to verify tables

### Port Already in Use

**Error:** `Error: listen EADDRINUSE: address already in use :::5000`

**Fix:**
1. Change PORT in `.env` to different number (e.g., 5001)
2. Or kill process using port: `lsof -ti:5000 | xargs kill -9`

### OpenAI Error

**Error:** `Invalid API Key` or `Insufficient quota`

**Fix:**
1. Verify OPENAI_API_KEY in `.env`
2. Check OpenAI account has credits
3. Visit: https://platform.openai.com/account/billing

---

## 📖 Next Steps

### For Development:
1. Read [README.md](./README.md) for full documentation
2. Read [AWS_SETUP_GUIDE.md](./AWS_SETUP_GUIDE.md) for detailed AWS info
3. Customize resume templates in database
4. Add more users
5. Test all features thoroughly

### For Production:
1. Review [DEPLOYMENT_CHECKLIST.md](./DEPLOYMENT_CHECKLIST.md)
2. Set up EC2 instance or use AWS Elastic Beanstalk
3. Configure domain name and SSL
4. Set up monitoring and alerts
5. Enable automated backups
6. Implement rate limiting
7. Add user registration endpoint

---

## 💡 Tips

**Save Money:**
- Use Free Tier (750 hours/month for 12 months)
- Stop RDS when not in use
- Use `db.t3.micro` instance
- Set CloudWatch cost alerts

**Improve Performance:**
- Add database indexes for common queries
- Implement caching (Redis)
- Use connection pooling (already configured)
- Optimize OpenAI prompts for speed

**Security:**
- Never commit `.env` to Git (already in .gitignore)
- Use strong passwords (16+ characters)
- Rotate credentials quarterly
- Enable RDS encryption
- Use HTTPS in production
- Implement rate limiting

---

## 🆘 Getting Help

### Check Logs
```bash
# Application logs
npm start 2>&1 | tee app.log

# PM2 logs (if using PM2)
pm2 logs resume-generator
```

### Test Database
```bash
# Run comprehensive test
npm run db:test

# Connect with psql
psql "postgresql://postgres:password@endpoint:5432/resume_generator"
```

### AWS Console
- RDS Console: https://console.aws.amazon.com/rds
- CloudWatch Logs: https://console.aws.amazon.com/cloudwatch
- IAM Users: https://console.aws.amazon.com/iam

---

## 📞 Support Resources

- **AWS Documentation**: https://docs.aws.amazon.com/rds
- **PostgreSQL Docs**: https://www.postgresql.org/docs
- **OpenAI API Docs**: https://platform.openai.com/docs
- **Express.js Guide**: https://expressjs.com/guide

---

## ✅ Success Checklist

After completing this guide, you should be able to:

- [x] Create AWS RDS PostgreSQL instance
- [x] Configure security groups
- [x] Connect application to RDS
- [x] Initialize database schema
- [x] Create users
- [x] Generate resumes with AI
- [x] Download resumes as PDF/DOCX
- [x] Understand basic troubleshooting

---

## 🎓 What You've Learned

- How to create and configure AWS RDS PostgreSQL
- Database migration and schema management
- Environment variable configuration
- PostgreSQL connection pooling
- Session management with PostgreSQL
- Integration with OpenAI API
- PDF and DOCX generation in Node.js

---

**⏱️ Total Setup Time:** ~30 minutes

**💵 Monthly Cost (After Free Tier):** ~$15 for db.t3.micro

**🚀 Ready for Production:** Follow [DEPLOYMENT_CHECKLIST.md](./DEPLOYMENT_CHECKLIST.md)

---

**Need more help?** Read the comprehensive guides:
- [README.md](./README.md) - Complete documentation
- [AWS_SETUP_GUIDE.md](./AWS_SETUP_GUIDE.md) - Detailed AWS setup
- [DEPLOYMENT_CHECKLIST.md](./DEPLOYMENT_CHECKLIST.md) - Production deployment

**Happy Resume Generating! 🎉**
