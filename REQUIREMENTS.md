# Email Service API - Requirements

## 📋 System Requirements

### Hardware Requirements

#### Minimum (Development)

- **CPU:** 2 cores
- **RAM:** 2 GB
- **Storage:** 5 GB free space
- **Network:** Internet connection untuk SMTP

#### Recommended (Production)

- **CPU:** 4 cores atau lebih
- **RAM:** 4 GB atau lebih
- **Storage:** 20 GB free space (untuk logs dan Redis persistence)
- **Network:** Stable internet connection dengan bandwidth minimal 10 Mbps

### Software Requirements

#### Required

1. **Node.js**

   - Version: 16.x atau lebih tinggi
   - Recommended: 18.x atau 20.x LTS
   - Download: https://nodejs.org/

2. **npm atau yarn**

   - npm: v8.x atau lebih tinggi (bundled dengan Node.js)
   - atau yarn: v1.22.x atau lebih tinggi

3. **Redis**

   - Version: 6.x atau 7.x
   - Required untuk queue system
   - Options:
     - Docker: `docker run -d -p 6379:6379 redis:7-alpine`
     - Windows: https://github.com/microsoftarchive/redis/releases
     - Linux: `apt-get install redis-server` atau `yum install redis`
     - Cloud: Redis Cloud, Upstash, AWS ElastiCache

4. **SMTP Server Access**
   - Gmail (with App Password)
   - SendGrid
   - AWS SES
   - Mailgun
   - Custom SMTP server
   - Required credentials:
     - SMTP Host
     - SMTP Port
     - SMTP Username
     - SMTP Password/App Password

#### Optional (for Docker Deployment)

5. **Docker**

   - Version: 20.x atau lebih tinggi
   - Docker Desktop untuk Windows/Mac
   - Download: https://www.docker.com/products/docker-desktop

6. **Docker Compose**
   - Version: 2.x atau lebih tinggi
   - Bundled dengan Docker Desktop
   - Linux: Install terpisah

## 📦 Dependencies

### Production Dependencies

```json
{
  "express": "^4.18.2", // Web framework
  "typescript": "^5.3.3", // TypeScript compiler
  "nodemailer": "^6.9.7", // Email sending library
  "handlebars": "^4.7.8", // Template engine
  "multer": "^1.4.5-lts.1", // File upload handler
  "joi": "^17.11.0", // Validation library
  "dotenv": "^16.3.1", // Environment variables
  "cors": "^2.8.5", // CORS middleware
  "winston": "^3.11.0", // Logger
  "winston-daily-rotate-file": "^4.7.1", // Log rotation
  "bull": "^4.12.0", // Queue system
  "ioredis": "^5.3.2", // Redis client
  "swagger-jsdoc": "^6.2.8", // Swagger spec generator
  "swagger-ui-express": "^5.0.0" // Swagger UI
}
```

### Development Dependencies

```json
{
  "@types/express": "^4.17.21",
  "@types/node": "^20.10.5",
  "@types/nodemailer": "^6.4.14",
  "@types/multer": "^1.4.11",
  "@types/cors": "^2.8.17",
  "@types/swagger-jsdoc": "^6.0.4",
  "@types/swagger-ui-express": "^4.1.6",
  "ts-node": "^10.9.2",
  "nodemon": "^3.0.2"
}
```

## 🔐 Access Requirements

### 1. Gmail Setup (if using Gmail)

**Requirements:**

- Active Gmail account
- 2-Factor Authentication enabled
- App Password generated

**Steps:**

1. Enable 2FA: https://myaccount.google.com/security
2. Generate App Password: https://myaccount.google.com/apppasswords
3. Select "Mail" as app type
4. Copy 16-character password
5. Use in `SMTP_PASS` environment variable

### 2. Redis Access

**Local Redis:**

- Host: `localhost`
- Port: `6379` (default)
- No password (development)

**Production Redis:**

- Stable connection
- Authentication enabled (recommended)
- TLS/SSL enabled (recommended)
- Persistent storage configured

### 3. Network Requirements

**Ports that need to be open:**

- `3000` - Email API (configurable)
- `6379` - Redis (if local)
- `587` - SMTP (Gmail/most providers)
- `465` - SMTP SSL (alternative)
- `8081` - Redis Commander (optional, monitoring)

**Firewall Rules:**

- Outbound: Allow connections to SMTP server
- Inbound: Allow connections to API port (production)
- Allow Docker network communication (if using Docker)

## 🌐 Environment Configuration

### Required Environment Variables

```env
# Server Configuration
PORT=3000                          # API port
NODE_ENV=production               # development | production

# SMTP Configuration (REQUIRED)
SMTP_HOST=smtp.gmail.com          # SMTP server host
SMTP_PORT=587                     # SMTP port
SMTP_SECURE=false                 # true for 465, false for 587
SMTP_USER=your-email@gmail.com    # SMTP username
SMTP_PASS=your-app-password       # SMTP password/app password

# Email Defaults
DEFAULT_FROM_EMAIL=noreply@yourdomain.com
DEFAULT_FROM_NAME=Your App Name

# Redis Configuration (REQUIRED)
REDIS_HOST=localhost              # Redis host
REDIS_PORT=6379                   # Redis port
REDIS_PASSWORD=                   # Redis password (optional)

# File Upload Configuration
MAX_FILE_SIZE=10485760            # 10MB in bytes
ALLOWED_FILE_TYPES=pdf,doc,docx,jpg,jpeg,png,gif,txt,csv,xlsx

# Logging Configuration
LOG_LEVEL=info                    # error | warn | info | debug
```

### Optional Environment Variables

```env
# Rate Limiting (recommended for production)
RATE_LIMIT_WINDOW_MS=900000       # 15 minutes
RATE_LIMIT_MAX_REQUESTS=100       # Max requests per window

# Queue Configuration
QUEUE_CONCURRENCY=1               # Concurrent jobs
QUEUE_RETRY_ATTEMPTS=3            # Retry attempts
QUEUE_RETRY_DELAY=5000           # Initial retry delay (ms)

# Security
CORS_ORIGIN=*                     # CORS allowed origins
API_KEY=                          # Optional API key
```

## 🔧 Installation Requirements

### Development Setup

1. **Clone or extract project**

   ```bash
   cd d:\AplikasiTempo\express\email_service
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Configure environment**

   ```bash
   copy .env.example .env
   # Edit .env dengan credentials
   ```

4. **Start Redis**

   ```bash
   # Docker
   docker run -d --name redis -p 6379:6379 redis:7-alpine

   # atau Redis server lokal
   redis-server
   ```

5. **Run application**
   ```bash
   npm run dev
   ```

### Production Setup (Docker)

1. **Install Docker & Docker Compose**

   - Docker Desktop (Windows/Mac)
   - Docker Engine + Docker Compose (Linux)

2. **Configure production environment**

   ```bash
   copy .env.production.example .env.production
   # Edit .env.production dengan credentials
   ```

3. **Deploy**

   ```bash
   # Windows
   .\deploy.ps1

   # Linux/Mac
   chmod +x deploy.sh
   ./deploy.sh
   ```

## 📊 Performance Requirements

### Expected Performance

**Asynchronous Endpoint (`/send-async`):**

- Response time: < 100ms
- Throughput: 1000+ requests/second (depends on hardware)
- Queue processing: 1-5 seconds per email (depends on SMTP)

**Synchronous Endpoint (`/send`):**

- Response time: 2-5 seconds (includes email sending)
- Throughput: Limited by SMTP rate limits
- Not recommended for production

### Scaling Considerations

**Single Instance Limits:**

- Concurrent connections: ~10,000
- Queue capacity: Limited by Redis memory
- Email throughput: ~100-500 emails/minute (depends on SMTP provider)

**Scaling Options:**

1. Horizontal scaling: Multiple API instances
2. Redis clustering: High availability
3. Load balancer: Distribute traffic
4. Queue workers: Separate worker instances

## 🔒 Security Requirements

### Mandatory Security Measures

1. **Environment Variables**

   - Never commit `.env` to version control
   - Use `.env.example` as template only
   - Store production secrets securely (AWS Secrets Manager, Azure Key Vault, etc.)

2. **SMTP Authentication**

   - Use App Passwords instead of account password
   - Enable 2FA on email accounts
   - Rotate credentials regularly

3. **File Upload Security**

   - Validate file types
   - Limit file sizes
   - Scan for malware (recommended)
   - Auto-delete after processing

4. **API Security**
   - Implement rate limiting (production)
   - Use HTTPS/TLS in production
   - Validate all inputs
   - Sanitize user data

### Recommended Security Measures

1. **Network Security**

   - Use VPC/private networks
   - Restrict Redis access to localhost/internal network
   - Use firewall rules
   - Enable Redis authentication

2. **Monitoring**

   - Log all email activities
   - Monitor failed attempts
   - Alert on suspicious activities
   - Track queue metrics

3. **Compliance**
   - GDPR compliance (if applicable)
   - CAN-SPAM Act compliance (US)
   - Store minimal user data
   - Provide unsubscribe mechanism

## 🧪 Testing Requirements

### Development Testing

```bash
# Health check
curl http://localhost:3000/api/email/health

# Send test email
curl -X POST http://localhost:3000/api/email/send-async \
  -H "Content-Type: application/json" \
  -d '{"to":"test@example.com","subject":"Test","text":"Test"}'

# Check queue stats
curl http://localhost:3000/api/email/queue/stats
```

### Production Checklist

- [ ] SMTP connection successful
- [ ] Redis connection successful
- [ ] Email delivery working
- [ ] Queue processing working
- [ ] Logs being written
- [ ] Health check returning 200
- [ ] API documentation accessible
- [ ] File upload working
- [ ] Template rendering working
- [ ] Error handling working
- [ ] Auto-retry working
- [ ] Job status tracking working

## 📝 Maintenance Requirements

### Regular Maintenance

**Daily:**

- Monitor error logs
- Check queue statistics
- Verify email delivery rates

**Weekly:**

- Review failed jobs
- Check disk space (logs, Redis)
- Analyze performance metrics

**Monthly:**

- Rotate credentials (if policy requires)
- Update dependencies (security patches)
- Review and archive old logs
- Backup Redis data

### Monitoring Metrics

**Application Metrics:**

- Request rate
- Response time
- Error rate
- Queue length
- Job completion rate
- Job failure rate

**System Metrics:**

- CPU usage
- Memory usage
- Disk usage (logs)
- Network bandwidth
- Redis memory usage

**Business Metrics:**

- Emails sent per day
- Success rate
- Average delivery time
- Bounce rate
- Queue backlog

## 🆘 Support Requirements

### Documentation Required

- [x] README.md - Installation & usage guide
- [x] REQUIREMENTS.md - This file
- [x] API Documentation - Swagger UI at `/api-docs`
- [x] Code comments - Inline documentation
- [x] Environment examples - `.env.example`, `.env.production.example`

### Support Channels

**For Issues:**

- Check logs in `logs/` directory
- Check application health: `/api/email/health`
- Check queue stats: `/api/email/queue/stats`
- Review Redis logs: `docker-compose logs redis`
- Check API logs: `docker-compose logs email-api`

**Common Issues:**

- SMTP authentication failed → Check credentials
- Redis connection failed → Verify Redis is running
- Queue not processing → Check worker logs
- File upload failed → Check file size/type limits
- Template not found → Verify template file exists

## 🚀 Deployment Requirements

### Development Deployment

**Requirements:**

- Node.js installed
- Redis running (local or remote)
- SMTP credentials configured
- Port 3000 available

**Command:**

```bash
npm run dev
```

### Production Deployment (Docker)

**Requirements:**

- Docker & Docker Compose installed
- Ports 3000, 6379 available
- `.env.production` configured
- Sufficient disk space (logs, Redis data)

**Command:**

```bash
docker-compose up -d
# or
.\deploy.ps1  # Windows
./deploy.sh   # Linux/Mac
```

### Cloud Deployment

**Supported Platforms:**

- AWS (ECS, EKS, Elastic Beanstalk)
- Azure (Container Instances, AKS)
- Google Cloud (Cloud Run, GKE)
- Digital Ocean (App Platform, Kubernetes)
- Heroku
- Railway
- Render

**Requirements:**

- Container registry (Docker Hub, ECR, ACR, GCR)
- Redis service (ElastiCache, Azure Cache, Cloud Memorystore)
- Load balancer (ALB, Azure LB, Cloud Load Balancing)
- Log aggregation (CloudWatch, Azure Monitor, Stackdriver)

## 📈 Capacity Planning

### Small Scale (Startup)

- Traffic: < 10,000 emails/day
- Setup: Single instance + Redis
- Resources: 1 vCPU, 2 GB RAM
- Cost: ~$20-50/month

### Medium Scale (Growing Business)

- Traffic: 10,000 - 100,000 emails/day
- Setup: 2-3 instances + Redis cluster
- Resources: 2 vCPU, 4 GB RAM per instance
- Cost: ~$100-300/month

### Large Scale (Enterprise)

- Traffic: > 100,000 emails/day
- Setup: Auto-scaling cluster + Redis cluster + Load balancer
- Resources: Scalable based on load
- Cost: $500+ per month

## ✅ Success Criteria

### Functional Requirements Met

- [x] Send email with attachments
- [x] Template-based emails
- [x] Custom HTML emails
- [x] Queue system (async sending)
- [x] Job tracking
- [x] Auto-retry mechanism
- [x] Health monitoring
- [x] API documentation
- [x] Logging system

### Non-Functional Requirements Met

- [x] Response time < 100ms (async)
- [x] High availability (with proper setup)
- [x] Scalable architecture
- [x] Secure by default
- [x] Well documented
- [x] Easy to deploy
- [x] Production ready

---

**Version:** 2.0.0  
**Last Updated:** November 26, 2025  
**Status:** Production Ready ✅
