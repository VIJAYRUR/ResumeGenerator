# Resume Generator - AWS Cloud Edition

AI-powered resume generator with AWS RDS PostgreSQL backend. Generate tailored, ATS-optimized resumes using OpenAI GPT-4.

## 🚀 Features

- **AI-Powered Resume Generation**: Uses OpenAI GPT-4 to tailor resumes to job descriptions
- **AWS RDS PostgreSQL**: Scalable, managed cloud database
- **Multiple Export Formats**: Download resumes as PDF or DOCX
- **Job Description Extraction**: Automatically extract JD from job posting URLs
- **Session Management**: Secure authentication with PostgreSQL session store
- **Resume Templates**: Store and manage multiple resume templates
- **Cloud-Ready**: Designed for AWS deployment with best practices

## 📋 Prerequisites

- Node.js 18+ and npm 9+
- AWS Account with RDS access
- OpenAI API key
- AWS credentials (Access Key & Secret Key)

## 🏗️ Architecture

```
┌─────────────────┐
│   Web Browser   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Express Server │ ◄─── OpenAI API
│   (Node.js)     │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│   AWS RDS       │
│   PostgreSQL    │
└─────────────────┘
```

## 📦 Database Schema

### Tables:
- **users**: User authentication and profiles
- **resume_templates**: User's resume templates and AI instructions
- **user_sessions**: Session management
- **generated_resumes**: History of generated resumes

## 🛠️ Installation

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd Resume_Generator
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up AWS RDS PostgreSQL

Follow the comprehensive setup guide: **[AWS_SETUP_GUIDE.md](./AWS_SETUP_GUIDE.md)**

Quick steps:
1. Create RDS PostgreSQL instance in AWS Console
2. Configure security group to allow your IP
3. Get RDS endpoint URL

### 4. Configure environment variables

Copy `.env.example` to `.env` and update with your credentials:

```bash
cp .env.example .env
```

Edit `.env`:
```env
# AWS RDS PostgreSQL Configuration
DATABASE_URL=postgresql://postgres:password@your-rds-endpoint.region.rds.amazonaws.com:5432/resume_generator

# AWS Credentials
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
AWS_REGION=us-east-1

# Session Secret (generate with: openssl rand -hex 32)
SESSION_SECRET=your-super-secret-session-key

# OpenAI API Key
OPENAI_API_KEY=sk-your-openai-api-key

# Server Configuration
PORT=5000
NODE_ENV=development
```

### 5. Initialize database

```bash
npm run migrate
```

This will:
- Test database connection
- Create all required tables
- Set up indexes and triggers
- Verify schema

### 6. Start the application

```bash
# Development mode
npm run dev

# Production mode
npm run prod

# Or simply
npm start
```

The server will start at `http://localhost:5000`

## 📖 API Endpoints

### Authentication
- `POST /login` - User login
- `POST /logout` - User logout
- `GET /me` - Get current user info

### Resume Generation
- `POST /generate-resume-json` - Generate resume from job description
- `POST /download-word` - Download resume as DOCX
- `POST /download-pdf` - Download resume as PDF
- `POST /extract-jd` - Extract job description from URL

## 🎯 Usage

### 1. Create a user

You can create users directly in the database or implement a signup endpoint.

Using PostgreSQL:
```sql
INSERT INTO users (username, firstname, lastname, password_hash, email)
VALUES (
    'john_doe',
    'John',
    'Doe',
    '$2b$10$<bcrypt-hashed-password>',
    'john@example.com'
);
```

To hash a password in Node.js:
```javascript
const bcrypt = require('bcrypt');
const hash = await bcrypt.hash('your-password', 10);
console.log(hash);
```

### 2. Add resume template

```sql
INSERT INTO resume_templates (
    user_id,
    template_markdown,
    custom_instructions,
    template_name,
    is_default
)
VALUES (
    1,
    'Your Name - Your Title
phone | email | location

PROFESSIONAL SUMMARY
Your summary here...

TECHNICAL SKILLS
**Languages**: Python, JavaScript
**Frameworks**: React, Node.js

WORK EXPERIENCE
**Software Engineer** @ Company Name | Jan 2020 – Present
- Achievement 1
- Achievement 2',
    'You are a senior technical resume writer. Tailor the resume to match the job description.',
    'Software Engineer Template',
    true
);
```

### 3. Access the application

1. Open browser and go to `http://localhost:5000`
2. Log in with your credentials
3. Paste a job description or URL
4. Click "Generate Resume"
5. Download as PDF or DOCX

## 🗂️ Project Structure

```
Resume_Generator/
├── server.js              # Main Express server
├── db-init.sql           # Database schema SQL
├── db-migrate.js         # Migration script
├── package.json          # Dependencies and scripts
├── .env                  # Environment variables (DO NOT COMMIT)
├── .env.example          # Environment template
├── .gitignore            # Git ignore rules
├── README.md             # This file
├── AWS_SETUP_GUIDE.md    # Detailed AWS setup guide
└── public/               # Frontend files
    ├── app.html          # Main application page
    ├── login.html        # Login page
    └── assets/           # CSS, JavaScript, fonts
        ├── app.css
        ├── app.js
        ├── drag.js
        ├── edit.js
        ├── render.js
        ├── utils.js
        └── fonts/        # Arial fonts for PDF generation
```

## 🔧 NPM Scripts

```bash
npm start          # Start server (production)
npm run dev        # Start server (development)
npm run prod       # Start server (production with NODE_ENV)
npm run migrate    # Run database migration
npm run db:init    # Alias for migrate
npm run db:test    # Test database connection
```

## 🔒 Security

### Environment Variables
- Never commit `.env` to version control
- Use strong, random values for `SESSION_SECRET`
- Rotate credentials regularly

### Database
- Use strong passwords for RDS
- Restrict security group to specific IPs
- Enable RDS encryption at rest
- Use SSL/TLS for connections in production

### AWS Credentials
- Store in environment variables, not code
- Use IAM roles when running on EC2/ECS
- Rotate access keys regularly
- Follow principle of least privilege

## 🚀 Deployment

### AWS EC2 Deployment

1. Launch EC2 instance (Amazon Linux 2 or Ubuntu)
2. Install Node.js 18+
3. Clone repository
4. Configure `.env` with RDS endpoint
5. Run `npm install`
6. Run `npm run migrate`
7. Start with `npm run prod`

### Using PM2 (Process Manager)

```bash
# Install PM2
npm install -g pm2

# Start application
pm2 start server.js --name resume-generator

# Save PM2 configuration
pm2 save

# Set up PM2 to start on boot
pm2 startup
```

### Environment Variables in Production

For production, consider using:
- AWS Secrets Manager
- AWS Systems Manager Parameter Store
- Environment variables in EC2 user data
- Docker secrets (if containerized)

## 📊 Monitoring

### Application Health
```bash
# Check if server is running
curl http://localhost:5000/

# Check database connection
npm run db:test
```

### AWS RDS Monitoring
- CloudWatch metrics (CPU, connections, disk space)
- RDS Performance Insights
- CloudWatch Alarms for critical metrics

## 🐛 Troubleshooting

### Database Connection Issues

1. **Check DATABASE_URL format**
   ```env
   DATABASE_URL=postgresql://username:password@endpoint:5432/dbname
   ```

2. **Verify RDS is accessible**
   ```bash
   telnet your-rds-endpoint.rds.amazonaws.com 5432
   ```

3. **Check security group**
   - Ensure port 5432 is open for your IP
   - Verify VPC and subnet configuration

4. **Test connection manually**
   ```bash
   psql "postgresql://username:password@endpoint:5432/dbname"
   ```

### Server Won't Start

1. **Check port availability**
   ```bash
   lsof -i :5000
   ```

2. **Verify environment variables**
   ```bash
   node -e "require('dotenv').config(); console.log(process.env.DATABASE_URL)"
   ```

3. **Check logs**
   ```bash
   NODE_ENV=development npm start
   ```

### Resume Generation Fails

1. **Verify OpenAI API key**
2. **Check OpenAI account credits**
3. **Review error messages in console**
4. **Ensure template exists for user**

## 💰 Cost Estimation

### AWS RDS Free Tier (12 months)
- 750 hours/month of db.t3.micro
- 20 GB storage
- 20 GB backup

### After Free Tier
- **db.t3.micro**: ~$15/month (suitable for low traffic)
- **db.t3.small**: ~$30/month (moderate traffic)
- **db.t3.medium**: ~$60/month (higher traffic)

### Additional Costs
- Data transfer (usually minimal)
- Backup storage beyond 20 GB
- CloudWatch logs (if enabled)

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📝 License

ISC License

## 🙏 Acknowledgments

- OpenAI for GPT-4 API
- AWS for RDS PostgreSQL
- Express.js community
- All open-source contributors

## 📞 Support

For issues and questions:
1. Check [AWS_SETUP_GUIDE.md](./AWS_SETUP_GUIDE.md)
2. Review troubleshooting section
3. Check application logs
4. Verify AWS RDS status in console

---

**Built with ❤️ using Node.js, Express, PostgreSQL, and OpenAI**

---

## Quick Start Checklist

- [ ] AWS RDS PostgreSQL instance created
- [ ] Security group configured for your IP
- [ ] `.env` file configured with RDS endpoint
- [ ] Dependencies installed (`npm install`)
- [ ] Database migrated (`npm run migrate`)
- [ ] OpenAI API key added
- [ ] Application started (`npm start`)
- [ ] First user created
- [ ] Resume template added
- [ ] Test resume generated successfully

🎉 **Ready to generate amazing resumes!**
