# AWS Deployment Checklist

Complete checklist for deploying the Resume Generator to AWS with RDS PostgreSQL.

---

## Pre-Deployment

### AWS Account Setup
- [ ] AWS Account created
- [ ] AWS CLI installed (optional but recommended)
- [ ] AWS credentials configured (Access Key & Secret Key)
- [ ] Billing alerts set up
- [ ] Cost budget configured

### Local Development
- [ ] Node.js 18+ installed
- [ ] Git repository set up
- [ ] `.gitignore` includes `.env` and `node_modules/`
- [ ] All dependencies listed in `package.json`
- [ ] Application runs successfully locally

---

## AWS RDS Setup

### Create RDS Instance
- [ ] Navigate to AWS RDS Console
- [ ] Click "Create database"
- [ ] Select PostgreSQL engine (version 15+)
- [ ] Choose appropriate template (Free tier/Dev/Prod)
- [ ] Configure DB instance identifier: `resume-generator-db`
- [ ] Set master username: `postgres` (or custom)
- [ ] Create strong master password (save securely!)
- [ ] Select instance size (db.t3.micro for free tier)
- [ ] Configure storage (20GB minimum)
- [ ] Enable storage autoscaling
- [ ] Set to publicly accessible (for external access)
- [ ] Create new security group or use existing
- [ ] Set database name: `resume_generator`
- [ ] Enable automated backups (7 days minimum)
- [ ] Enable encryption at rest
- [ ] Click "Create database"
- [ ] Wait 5-10 minutes for instance creation

### Configure Security Group
- [ ] Navigate to RDS instance details
- [ ] Click on VPC security group
- [ ] Edit inbound rules
- [ ] Add PostgreSQL rule (port 5432)
- [ ] Set source to "My IP" or specific IP range
- [ ] Save security group rules
- [ ] Test connectivity: `telnet <rds-endpoint> 5432`

### Get RDS Endpoint
- [ ] Copy RDS endpoint from AWS Console
- [ ] Format: `<identifier>.<random>.us-east-1.rds.amazonaws.com`
- [ ] Note down endpoint, username, password, database name

---

## Application Configuration

### Environment Variables
- [ ] Create `.env` file from `.env.example`
- [ ] Set `DATABASE_URL` with RDS endpoint
  ```
  postgresql://postgres:password@endpoint:5432/resume_generator
  ```
- [ ] Set `AWS_ACCESS_KEY_ID`
- [ ] Set `AWS_SECRET_ACCESS_KEY`
- [ ] Set `AWS_REGION` (e.g., us-east-1)
- [ ] Generate strong `SESSION_SECRET` (use `openssl rand -hex 32`)
- [ ] Set `OPENAI_API_KEY`
- [ ] Set `NODE_ENV=production`
- [ ] Set `PORT=5000` (or desired port)
- [ ] Verify all required environment variables are set

### Database Configuration
- [ ] Review `DB_POOL_MIN` (default: 2)
- [ ] Review `DB_POOL_MAX` (default: 10)
- [ ] Review `DB_CONNECTION_TIMEOUT` (default: 30000)
- [ ] Review `DB_IDLE_TIMEOUT` (default: 30000)
- [ ] Review `DB_STATEMENT_TIMEOUT` (default: 60000)

---

## Database Initialization

### Install Dependencies
- [ ] Run `npm install`
- [ ] Verify all packages installed successfully
- [ ] Check for any security vulnerabilities: `npm audit`
- [ ] Fix vulnerabilities if any: `npm audit fix`

### Test Database Connection
- [ ] Run `npm run db:test`
- [ ] Verify successful connection
- [ ] Check PostgreSQL version
- [ ] Verify server time is correct
- [ ] Troubleshoot if connection fails

### Run Database Migration
- [ ] Run `npm run migrate`
- [ ] Verify all tables created:
  - [ ] users
  - [ ] resume_templates
  - [ ] user_sessions
  - [ ] generated_resumes
- [ ] Verify indexes created
- [ ] Verify triggers created
- [ ] Check for any migration errors

### Create Initial User
- [ ] Run `npm run db:create-user`
- [ ] Enter username (min 3 characters)
- [ ] Enter first name
- [ ] Enter last name
- [ ] Enter email (optional)
- [ ] Enter password (min 6 characters)
- [ ] Choose to create default template: Yes
- [ ] Verify user created successfully
- [ ] Note down credentials for testing

---

## Application Testing

### Local Testing
- [ ] Start server: `npm start`
- [ ] Verify server starts without errors
- [ ] Check database connection established
- [ ] Verify all environment variables loaded

### Endpoint Testing
- [ ] Test health: `curl http://localhost:5000/`
- [ ] Test login page: Visit `http://localhost:5000/login`
- [ ] Test login API: POST to `/login`
- [ ] Test authentication: GET `/me`
- [ ] Test logout: POST `/logout`
- [ ] Test resume generation: POST `/generate-resume-json`
- [ ] Test Word download: POST `/download-word`
- [ ] Test PDF download: POST `/download-pdf`
- [ ] Test JD extraction: POST `/extract-jd`

### Functional Testing
- [ ] Log in with created user
- [ ] Navigate to application page
- [ ] Paste job description
- [ ] Generate resume
- [ ] Verify resume content is tailored
- [ ] Download as PDF
- [ ] Download as DOCX
- [ ] Test with job posting URL
- [ ] Verify company name extraction
- [ ] Test logout

---

## Deployment (EC2/ECS/Elastic Beanstalk)

### If Deploying to EC2

#### Launch EC2 Instance
- [ ] Choose AMI (Amazon Linux 2 or Ubuntu)
- [ ] Select instance type (t2.micro for free tier)
- [ ] Configure instance details
- [ ] Add storage (8GB minimum)
- [ ] Configure security group:
  - [ ] SSH (port 22) from My IP
  - [ ] HTTP (port 80) from anywhere
  - [ ] HTTPS (port 443) from anywhere
  - [ ] Custom TCP (port 5000) from anywhere
- [ ] Review and launch
- [ ] Create/select key pair
- [ ] Download key pair (.pem file)

#### Connect to EC2
- [ ] Set key permissions: `chmod 400 key.pem`
- [ ] SSH into instance: `ssh -i key.pem ec2-user@<public-ip>`
- [ ] Update system: `sudo yum update -y` (Amazon Linux)
- [ ] Install Node.js 18+
- [ ] Install Git
- [ ] Install PM2: `npm install -g pm2`

#### Deploy Application
- [ ] Clone repository or upload files
- [ ] Create `.env` file with production values
- [ ] Run `npm install`
- [ ] Run `npm run migrate`
- [ ] Run `npm run db:create-user` (if needed)
- [ ] Test: `npm start`
- [ ] Stop test server (Ctrl+C)
- [ ] Start with PM2: `pm2 start server.js --name resume-generator`
- [ ] Save PM2 config: `pm2 save`
- [ ] Setup PM2 startup: `pm2 startup`
- [ ] Run provided startup command

#### Configure Nginx (Optional)
- [ ] Install Nginx
- [ ] Configure reverse proxy
- [ ] Set up SSL with Let's Encrypt
- [ ] Restart Nginx

---

## Post-Deployment

### Verification
- [ ] Access application at `http://<public-ip>:5000`
- [ ] Test all functionality
- [ ] Check logs: `pm2 logs resume-generator`
- [ ] Monitor server health: `pm2 monit`
- [ ] Verify database connections in RDS metrics

### Monitoring Setup
- [ ] Set up CloudWatch for RDS
- [ ] Create alarms for:
  - [ ] CPU utilization > 80%
  - [ ] Database connections > 90% of max
  - [ ] Free storage < 2GB
  - [ ] Read/Write latency spikes
- [ ] Set up application logging
- [ ] Configure log rotation
- [ ] Set up error notifications

### Security Hardening
- [ ] Change default passwords
- [ ] Rotate AWS access keys
- [ ] Enable MFA on AWS account
- [ ] Restrict security group rules
- [ ] Enable RDS encryption (if not already)
- [ ] Enable SSL/TLS in application
- [ ] Set up WAF (Web Application Firewall)
- [ ] Enable CloudTrail for audit logs
- [ ] Review IAM permissions
- [ ] Implement least privilege access

### Backup and Recovery
- [ ] Verify RDS automated backups enabled
- [ ] Test database restore procedure
- [ ] Create manual snapshot
- [ ] Document recovery steps
- [ ] Set up backup monitoring
- [ ] Test disaster recovery plan

### Documentation
- [ ] Document RDS endpoint
- [ ] Document EC2 instance details
- [ ] Document security group rules
- [ ] Document deployment procedure
- [ ] Create runbook for common tasks
- [ ] Document troubleshooting steps
- [ ] Update README with production URLs

---

## Ongoing Maintenance

### Weekly
- [ ] Check application logs
- [ ] Monitor error rates
- [ ] Review CloudWatch metrics
- [ ] Check disk space on EC2
- [ ] Verify backups are running

### Monthly
- [ ] Review AWS costs
- [ ] Update dependencies: `npm update`
- [ ] Check for security patches
- [ ] Review and optimize database queries
- [ ] Clean up old sessions
- [ ] Archive old generated resumes

### Quarterly
- [ ] Rotate credentials
- [ ] Review security group rules
- [ ] Update SSL certificates
- [ ] Load testing
- [ ] Disaster recovery drill
- [ ] Cost optimization review

---

## Rollback Plan

### If Deployment Fails
- [ ] Stop application: `pm2 stop resume-generator`
- [ ] Restore previous version from Git
- [ ] Run `npm install`
- [ ] Restart: `pm2 restart resume-generator`

### If Database Issues
- [ ] Restore RDS from latest snapshot
- [ ] Verify data integrity
- [ ] Update DATABASE_URL if needed
- [ ] Restart application

### If Critical Bug
- [ ] Stop application immediately
- [ ] Display maintenance page
- [ ] Fix bug locally
- [ ] Test thoroughly
- [ ] Deploy fix
- [ ] Resume service

---

## Success Criteria

- [ ] Application accessible from public internet
- [ ] All endpoints responding correctly
- [ ] Users can register/login
- [ ] Resume generation works
- [ ] PDF/DOCX downloads work
- [ ] Database queries performing well (< 100ms)
- [ ] No error logs in production
- [ ] CloudWatch monitoring active
- [ ] Backups running daily
- [ ] SSL certificate valid
- [ ] Security group properly configured
- [ ] Cost within budget

---

## Contact Information

### AWS Support
- Account ID: _______________
- Support Plan: _______________

### Team Contacts
- Developer: _______________
- DevOps: _______________
- Database Admin: _______________

### Emergency Contacts
- On-call Engineer: _______________
- AWS Account Owner: _______________

---

## Notes

```
Add deployment-specific notes here:
- RDS Endpoint: _______________
- EC2 Public IP: _______________
- Domain Name: _______________
- SSL Cert Expiry: _______________
- Last Backup: _______________
```

---

**Last Updated**: [Date]
**Deployed By**: [Name]
**Deployment Date**: [Date]
**Version**: 2.0.0

---

✅ **Deployment Complete!**

🎉 Your Resume Generator is now running on AWS with RDS PostgreSQL!
