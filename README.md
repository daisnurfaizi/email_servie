# Email Service API

API service untuk mengirim email dengan dukungan attachment dan template yang dapat dikustomisasi.

## 🚀 Features

- ✅ Kirim email dengan attachment (opsional)
- ✅ Template email dengan Handlebars
- ✅ Custom HTML email dengan variable interpolation
- ✅ Support multiple recipients (to, cc, bcc)
- ✅ Validasi input dengan Joi
- ✅ File upload dengan Multer
- ✅ TypeScript & Express
- ✅ Service Pattern Architecture
- ✅ Health check endpoint
- ✅ Logging system dengan Winston (file-based dengan rotation)
- ✅ **Queue System dengan Bull & Redis (non-blocking async email)**
- ✅ **Background job processing dengan auto-retry**
- ✅ **Job status tracking dan monitoring**

## 📦 Installation

```bash
# Install dependencies
npm install

# Copy environment file
copy .env.example .env

# Edit .env dan sesuaikan dengan konfigurasi SMTP & Redis Anda

# Install dan jalankan Redis (jika belum)
# Windows: Download dari https://github.com/microsoftarchive/redis/releases
# atau gunakan Docker: docker run -d -p 6379:6379 redis:alpine
```

## ⚙️ Configuration

Edit file `.env`:

```env
PORT=3000
NODE_ENV=development

# Email Configuration (contoh: Gmail)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# Email Defaults
DEFAULT_FROM_EMAIL=noreply@yourdomain.com
DEFAULT_FROM_NAME=Your App Name

# File Upload
MAX_FILE_SIZE=10485760
ALLOWED_FILE_TYPES=pdf,doc,docx,jpg,jpeg,png,gif,txt,csv,xlsx

# Logging
LOG_LEVEL=info
```

### Setup Gmail App Password

1. Aktifkan 2-Factor Authentication di akun Google
2. Buka https://myaccount.google.com/apppasswords
3. Generate app password untuk "Mail"
4. Gunakan app password tersebut di `SMTP_PASS`

### Setup Redis

**Option 1: Docker (Recommended)**

```bash
docker run -d --name redis-email -p 6379:6379 redis:alpine
```

**Option 2: Windows**

- Download Redis dari: https://github.com/microsoftarchive/redis/releases
- Extract dan jalankan `redis-server.exe`

**Option 3: Cloud Redis**

- Gunakan Redis Cloud, Upstash, atau AWS ElastiCache
- Update `REDIS_HOST`, `REDIS_PORT`, dan `REDIS_PASSWORD` di `.env`

## 🏃 Running the Application

### Development Mode (Local)

```bash
# Install dependencies
npm install

# Development mode
npm run dev

# Access API Documentation
# Open browser: http://localhost:3000/api-docs

# Build
npm run build

# Production mode
npm start
```

### Production Mode (Docker) 🐳

**Prerequisites:**

- Docker & Docker Compose installed
- Port 3000 dan 6379 available

**Quick Start:**

```bash
# 1. Copy environment file
copy .env.production.example .env.production

# 2. Edit .env.production dengan SMTP credentials Anda

# 3. Deploy dengan Docker Compose
docker-compose up -d

# atau gunakan script deployment
.\deploy.ps1  # Windows
./deploy.sh   # Linux/Mac
```

**Docker Commands:**

```bash
# Start services
docker-compose up -d

# View logs
docker-compose logs -f

# View API logs only
docker-compose logs -f email-api

# Stop services
docker-compose down

# Restart services
docker-compose restart

# Stop and remove volumes (WARNING: deletes Redis data)
docker-compose down -v

# Rebuild images
docker-compose build --no-cache

# Start with Redis Commander (monitoring)
docker-compose --profile monitoring up -d
```

## 📡 API Endpoints

### 1. Send Email (Asynchronous - Recommended) ⚡

**Endpoint:** `POST /api/email/send-async`

**Response Time:** Instant (tidak menunggu email terkirim)

Client langsung dapat response dengan `jobId`, email dikirim di background.

**Content-Type:** `multipart/form-data`

#### Response:

```json
{
  "success": true,
  "message": "Email queued for sending",
  "jobId": "123456",
  "status": "queued"
}
```

### 2. Send Email (Synchronous)

**Endpoint:** `POST /api/email/send`

**Response Time:** Menunggu sampai email terkirim (~2-5 detik)

Gunakan jika perlu konfirmasi langsung bahwa email sudah terkirim.

### 3. Get Job Status

**Endpoint:** `GET /api/email/job/:jobId`

Cek status pengiriman email berdasarkan `jobId`.

**Response:**

```json
{
  "success": true,
  "job": {
    "id": "123456",
    "status": "completed",
    "progress": 100,
    "data": {
      "to": "user@example.com",
      "subject": "Welcome Email"
    },
    "result": {
      "success": true,
      "messageId": "<abc123@smtp.gmail.com>",
      "timestamp": "2025-11-26T10:30:45.000Z"
    },
    "attemptsMade": 1,
    "createdAt": "2025-11-26T10:30:40.000Z",
    "processedAt": "2025-11-26T10:30:42.000Z",
    "finishedAt": "2025-11-26T10:30:45.000Z"
  }
}
```

**Job Status Values:**

- `waiting` - Menunggu diproses
- `active` - Sedang diproses
- `completed` - Berhasil terkirim
- `failed` - Gagal terkirim
- `delayed` - Ditunda (retry)

### 4. Retry Failed Job

**Endpoint:** `POST /api/email/job/:jobId/retry`

Retry job yang gagal.

**Response:**

```json
{
  "success": true,
  "message": "Job queued for retry",
  "jobId": "123456"
}
```

### 5. Get Queue Statistics

**Endpoint:** `GET /api/email/queue/stats`

**Response:**

```json
{
  "success": true,
  "stats": {
    "waiting": 5,
    "active": 2,
    "completed": 150,
    "failed": 3,
    "delayed": 1,
    "total": 161
  }
}
```

### 6. Health Check

**Endpoint:** `GET /api/email/health`

**Response:**

```json
{
  "success": true,
  "message": "Email service is healthy",
  "smtp": {
    "host": "smtp.gmail.com",
    "port": "587",
    "connected": true
  }
}
```

## 📨 Request Body Options (sama untuk sync & async):

### 1. Send Email (Old Format - Still Works)

**Endpoint:** `POST /api/email/send`

**Content-Type:** `multipart/form-data`

#### Request Body Options:

**Option A: Text Email**

```json
{
  "to": "recipient@example.com",
  "subject": "Test Email",
  "text": "This is a plain text email"
}
```

**Option B: Custom HTML Email**

```json
{
  "to": ["user1@example.com", "user2@example.com"],
  "subject": "Welcome Email",
  "customHtml": "<h1>Hello {{name}}</h1><p>Welcome to {{appName}}!</p>",
  "templateData": {
    "name": "John Doe",
    "appName": "My Application"
  },
  "cc": "manager@example.com",
  "bcc": "admin@example.com"
}
```

**Option C: Using Template File**

```json
{
  "to": "user@example.com",
  "subject": "Welcome to Our Platform",
  "templateName": "welcome",
  "templateData": {
    "title": "Welcome!",
    "name": "John Doe",
    "message": "Thank you for joining us!",
    "buttonText": "Get Started",
    "buttonUrl": "https://example.com/start",
    "year": "2025",
    "companyName": "My Company"
  }
}
```

**With Attachments:**

Gunakan form-data dan tambahkan files dengan key `attachments`:

```
attachments: [file1.pdf, file2.jpg]
to: user@example.com
subject: Documents
text: Please find attached documents
```

#### Response Success:

```json
{
  "success": true,
  "messageId": "<message-id@smtp.server>",
  "message": "Email sent successfully"
}
```

#### Response Error:

```json
{
  "success": false,
  "message": "Failed to send email",
  "error": "Error details here"
}
```

---

## 🎯 Cara Penggunaan Queue System

### Skenario 1: Kirim Email & Langsung Response (Async)

```javascript
// Client request
POST /api/email/send-async
{
  "to": "user@example.com",
  "subject": "Welcome!",
  "customHtml": "<h1>Hello {{name}}</h1>",
  "templateData": { "name": "John" }
}

// Response langsung (< 100ms)
{
  "success": true,
  "jobId": "123456",
  "status": "queued"
}

// Email dikirim di background
```

### Skenario 2: Cek Status Pengiriman

```javascript
// Setelah dapat jobId, client bisa polling status
GET /api/email/job/123456

// Response saat sedang diproses
{
  "job": {
    "id": "123456",
    "status": "active",
    "progress": 50
  }
}

// Response setelah selesai
{
  "job": {
    "id": "123456",
    "status": "completed",
    "result": {
      "success": true,
      "messageId": "<abc@smtp>"
    }
  }
}
```

### Skenario 3: Auto Retry pada Kegagalan

```javascript
// Jika email gagal, system auto retry 3x
// dengan exponential backoff (5s, 25s, 125s)

// Check failed job
GET /api/email/job/123456
{
  "job": {
    "status": "failed",
    "failedReason": "Connection timeout",
    "attemptsMade": 3
  }
}

// Manual retry
POST /api/email/job/123456/retry
```

---

### 2. Health Check

**Endpoint:** `GET /api/email/health`

**Response:**

```json
{
  "success": true,
  "message": "Email service is healthy",
  "smtp": {
    "host": "smtp.gmail.com",
    "port": "587",
    "connected": true
  }
}
```

## 📝 Template System

### Built-in Templates

Template files berada di folder `templates/` dengan extension `.hbs` (Handlebars).

**Available Templates:**

- `welcome.hbs` - Template welcome email
- `notification.hbs` - Template notification

### Custom Templates

Buat file `.hbs` baru di folder `templates/`:

```html
<!-- templates/custom.hbs -->
<!DOCTYPE html>
<html>
  <head>
    <title>{{title}}</title>
  </head>
  <body>
    <h1>Hello {{userName}}</h1>
    <p>{{message}}</p>

    {{#if showButton}}
    <a href="{{buttonUrl}}">{{buttonText}}</a>
    {{/if}}

    <p>Date: {{formatDate currentDate}}</p>
  </body>
</html>
```

### Handlebars Helpers

Helper yang tersedia:

- `{{formatDate date}}` - Format tanggal ke format Indonesia
- `{{uppercase text}}` - Convert ke uppercase
- `{{lowercase text}}` - Convert ke lowercase
- `{{#ifEquals arg1 arg2}}...{{/ifEquals}}` - Conditional equality

## 🧪 Testing with cURL

### 1. Async Email (Recommended)

```bash
curl -X POST http://localhost:3000/api/email/send-async \
  -H "Content-Type: application/json" \
  -d '{
    "to": "recipient@example.com",
    "subject": "Test Email",
    "text": "This is a test email"
  }'

# Response: { "jobId": "123456", "status": "queued" }
```

### 2. Check Job Status

```bash
curl http://localhost:3000/api/email/job/123456
```

### 3. Queue Statistics

```bash
curl http://localhost:3000/api/email/queue/stats
```

### 4. Text Email

```bash
curl -X POST http://localhost:3000/api/email/send-async \
  -H "Content-Type: application/json" \
  -d '{
    "to": "recipient@example.com",
    "subject": "Test Email",
    "text": "This is a test email"
  }'
```

### 5. Custom HTML Email

```bash
curl -X POST http://localhost:3000/api/email/send-async \
  -H "Content-Type: application/json" \
  -d '{
    "to": "recipient@example.com",
    "subject": "Custom HTML Email",
    "customHtml": "<h1>Hello {{name}}</h1><p>{{message}}</p>",
    "templateData": {
      "name": "John",
      "message": "Welcome to our service!"
    }
  }'
```

### 6. Template Email with Attachment

```bash
curl -X POST http://localhost:3000/api/email/send-async \
  -F "to=recipient@example.com" \
  -F "subject=Welcome Email" \
  -F "templateName=welcome" \
  -F 'templateData={"title":"Welcome","name":"John","message":"Thanks for signing up!","year":"2025","companyName":"MyApp"}' \
  -F "attachments=@/path/to/file.pdf"
```

## 🧩 Testing with Postman

1. **Create New Request**

   - Method: POST
   - URL: `http://localhost:3000/api/email/send-async`

2. **For JSON Request:**

   - Body → raw → JSON
   - Paste JSON body
   - Send request
   - Save the `jobId` from response

3. **Check Job Status:**

   - Method: GET
   - URL: `http://localhost:3000/api/email/job/{jobId}`

4. **For Form-data with Attachments:**
   - Body → form-data
   - Add fields: `to`, `subject`, `templateName`, `templateData`
   - Add file field: `attachments` (can add multiple)

## 📁 Project Structure

```
email_service/
├── src/
│   ├── config/
│   │   └── config.ts              # Configuration management
│   ├── controllers/
│   │   └── email.controller.ts    # Email controller
│   ├── services/
│   │   ├── email.service.ts       # Email service logic
│   │   ├── template.service.ts    # Template rendering
│   │   └── queue.service.ts       # Queue management
│   ├── queues/
│   │   └── email.queue.ts         # Bull queue configuration
│   ├── workers/
│   │   └── email.worker.ts        # Background job processor
│   ├── middlewares/
│   │   ├── validation.middleware.ts
│   │   ├── upload.middleware.ts
│   │   └── logger.middleware.ts   # HTTP request logging
│   ├── routes/
│   │   └── email.routes.ts        # API routes
│   ├── types/
│   │   ├── email.types.ts         # TypeScript types
│   │   └── queue.types.ts         # Queue job types
│   ├── utils/
│   │   └── logger.ts              # Winston logger configuration
│   └── index.ts                   # Application entry point
├── templates/
│   ├── welcome.hbs                # Welcome email template
│   └── notification.hbs           # Notification template
├── uploads/                       # Temporary upload folder
├── logs/                          # Log files directory
│   ├── combined-YYYY-MM-DD.log    # All logs
│   ├── error-YYYY-MM-DD.log       # Error logs only
│   ├── email-activity-YYYY-MM-DD.log # Email activity logs
│   ├── exceptions-YYYY-MM-DD.log  # Uncaught exceptions
│   └── rejections-YYYY-MM-DD.log  # Unhandled promise rejections
├── .env                           # Environment variables
├── .env.example                   # Environment template
├── tsconfig.json                  # TypeScript config
└── package.json
```

## 🛠️ Technologies Used

- **TypeScript** - Type-safe JavaScript
- **Express.js** - Web framework
- **Nodemailer** - Email sending
- **Handlebars** - Template engine
- **Multer** - File upload handling
- **Joi** - Validation
- **dotenv** - Environment configuration
- **Winston** - Logging framework
- **winston-daily-rotate-file** - Log rotation
- **Bull** - Redis-based queue system
- **Redis** - In-memory data store for queue
- **ioredis** - Redis client for Node.js

## ⚡ Queue System Architecture

### How It Works

```
Client Request → API → Add to Queue → Immediate Response (jobId)
                           ↓
                    Background Worker
                           ↓
                    Process Email Job
                           ↓
                   Update Job Status
                           ↓
          Client polls status using jobId
```

### Benefits

1. **Non-blocking** - Client tidak perlu menunggu email terkirim
2. **Scalable** - Bisa handle banyak request sekaligus
3. **Reliable** - Auto-retry jika gagal (3x dengan exponential backoff)
4. **Trackable** - Client bisa track status pengiriman
5. **Resilient** - Job tersimpan di Redis, tidak hilang jika server restart

### Queue Configuration

- **Retry Attempts:** 3x (configurable)
- **Backoff Strategy:** Exponential (5s → 25s → 125s)
- **Job Retention:**
  - Completed jobs: 24 hours
  - Failed jobs: 7 days
- **Concurrency:** 1 job per worker (configurable)

## 📊 Logging System

### Log Files

Semua log disimpan di folder `logs/` dengan format file yang di-rotate setiap hari:

- **`combined-YYYY-MM-DD.log`** - Semua log (info, warn, error)
- **`error-YYYY-MM-DD.log`** - Error logs saja
- **`email-activity-YYYY-MM-DD.log`** - Aktivitas pengiriman email
- **`exceptions-YYYY-MM-DD.log`** - Uncaught exceptions
- **`rejections-YYYY-MM-DD.log`** - Unhandled promise rejections

### Log Levels

- `error` - Error yang memerlukan perhatian
- `warn` - Warning yang tidak critical
- `info` - Informasi umum (email sent, HTTP requests)
- `debug` - Detail untuk debugging (development only)

### Log Format

```json
{
  "timestamp": "2025-11-26 10:30:45",
  "level": "info",
  "message": "Email sent",
  "event": "EMAIL_SENT",
  "to": "user@example.com",
  "subject": "Welcome Email",
  "messageId": "<message-id@smtp.server>",
  "hasAttachments": false,
  "success": true
}
```

### Log Retention

- Error logs: 14 hari
- Combined logs: 14 hari
- Email activity logs: 30 hari
- Maximum file size: 20MB per file
- Auto rotation ketika file mencapai size limit atau daily rotation

### Viewing Logs

```bash
# View semua logs hari ini
Get-Content logs/combined-2025-11-26.log

# View error logs
Get-Content logs/error-2025-11-26.log

# View email activity
Get-Content logs/email-activity-2025-11-26.log

# Follow logs (real-time)
Get-Content logs/combined-2025-11-26.log -Wait -Tail 50
```

## 📌 Notes

- Uploaded files akan otomatis dihapus setelah email terkirim
- Maximum file size default: 10MB (dapat diubah di `.env`)
- Maximum attachments: 10 files per request
- Template cache akan di-compile saat pertama kali digunakan
- **Log files tersimpan di folder `logs/` dengan automatic rotation**
- **Logs di-retain berdasarkan konfigurasi (14-30 hari)**
- **Development mode menampilkan logs ke console, production hanya ke file**
- **Queue jobs tersimpan di Redis dan persistent**
- **Gunakan `/send-async` untuk production (non-blocking)**
- **Gunakan `/send` hanya jika perlu konfirmasi immediate**

## ❓ FAQ

### Kapan menggunakan `/send-async` vs `/send`?

**Gunakan `/send-async` (Recommended):**

- Production environment
- Bulk email sending
- Tidak perlu konfirmasi immediate
- Client UI yang responsif
- High traffic scenarios

**Gunakan `/send`:**

- Testing/debugging
- Perlu konfirmasi langsung email terkirim
- Critical transactional emails yang perlu immediate feedback
- Low volume scenarios

### Bagaimana cara monitoring queue?

```bash
# Get queue statistics
curl http://localhost:3000/api/email/queue/stats

# Check specific job
curl http://localhost:3000/api/email/job/{jobId}
```

### Apa yang terjadi jika Redis down?

- API akan return error saat add job to queue
- Existing jobs di queue tidak hilang (persistent)
- Setelah Redis up lagi, worker akan continue processing
- Gunakan Redis cluster untuk high availability

### Berapa lama job disimpan?

- Completed jobs: 24 jam
- Failed jobs: 7 hari
- Bisa diubah di `src/queues/email.queue.ts`

## 🐳 Docker Deployment

### Architecture

```
┌─────────────────────────────────────────┐
│         Docker Compose                   │
├─────────────────────────────────────────┤
│                                          │
│  ┌──────────────┐   ┌───────────────┐  │
│  │  Email API   │◄──┤     Redis     │  │
│  │  (Node.js)   │   │   (Queue)     │  │
│  │  Port: 3000  │   │   Port: 6379  │  │
│  └──────────────┘   └───────────────┘  │
│         │                                │
│  ┌──────▼────────────────────────────┐  │
│  │   Redis Commander (Optional)      │  │
│  │   Monitoring UI - Port: 8081      │  │
│  └───────────────────────────────────┘  │
└─────────────────────────────────────────┘
```

### Services

1. **email-api** - Email Service API

   - Build dari Dockerfile
   - Multi-stage build (builder + production)
   - Health check enabled
   - Auto restart
   - Logs & templates mounted sebagai volumes

2. **redis** - Redis Queue Backend

   - Redis 7 Alpine image
   - Data persistence dengan volume
   - AOF (Append Only File) enabled
   - Health check enabled

3. **redis-commander** - Redis Monitoring (Optional)
   - Web UI untuk monitoring Redis
   - Hanya jalan jika profile `monitoring` aktif
   - Access di http://localhost:8081

### Quick Deployment Steps

**1. Prepare Environment**

```bash
# Copy production env template
copy .env.production.example .env.production

# Edit dengan SMTP credentials
notepad .env.production
```

**2. Deploy with Script (Recommended)**

```powershell
# Windows PowerShell
.\deploy.ps1
```

```bash
# Linux/Mac
chmod +x deploy.sh
./deploy.sh
```

**3. Manual Deployment**

```bash
# Build images
docker-compose build

# Start services
docker-compose up -d

# Check health
docker-compose ps

# View logs
docker-compose logs -f
```

### Monitoring

**View Service Status:**

```bash
docker-compose ps
```

**View Logs:**

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f email-api
docker-compose logs -f redis

# Last 100 lines
docker-compose logs --tail=100 email-api
```

**Redis Commander UI:**

```bash
# Start with monitoring
docker-compose --profile monitoring up -d

# Access at: http://localhost:8081
```

**Health Checks:**

```bash
# API Health
curl http://localhost:3000/api/email/health

# Queue Stats
curl http://localhost:3000/api/email/queue/stats

# Redis Ping
docker-compose exec redis redis-cli ping
```

### Scaling

**Scale Worker Instances:**

```bash
# Run multiple API instances
docker-compose up -d --scale email-api=3
```

**Configure External Load Balancer:**

- Nginx
- HAProxy
- AWS ALB
- Azure Load Balancer

### Backup & Restore

**Backup Redis Data:**

```bash
# Create backup
docker-compose exec redis redis-cli SAVE

# Copy backup file
docker cp email-service-redis:/data/dump.rdb ./backup/

# Or use volume backup
docker run --rm -v email_service_redis_data:/data -v $(pwd):/backup alpine tar czf /backup/redis-backup.tar.gz -C /data .
```

**Restore Redis Data:**

```bash
# Stop services
docker-compose down

# Restore from backup
docker run --rm -v email_service_redis_data:/data -v $(pwd):/backup alpine tar xzf /backup/redis-backup.tar.gz -C /data

# Start services
docker-compose up -d
```

### Troubleshooting

**Container tidak start:**

```bash
# Check logs
docker-compose logs email-api

# Check if ports are in use
netstat -ano | findstr "3000"
netstat -ano | findstr "6379"
```

**Redis connection failed:**

```bash
# Check Redis health
docker-compose exec redis redis-cli ping

# Check Redis logs
docker-compose logs redis

# Restart Redis
docker-compose restart redis
```

**Out of memory:**

```bash
# Check Redis memory
docker-compose exec redis redis-cli INFO memory

# Set memory limit in docker-compose.yml:
# deploy:
#   resources:
#     limits:
#       memory: 512M
```

### Production Best Practices

1. **Use Docker Secrets** untuk credentials
2. **Enable TLS/SSL** dengan reverse proxy (Nginx)
3. **Set resource limits** di docker-compose.yml
4. **Use Redis Cluster** untuk high availability
5. **Configure log rotation** untuk container logs
6. **Monitor dengan Prometheus + Grafana**
7. **Setup automated backups**
8. **Use container orchestration** (Kubernetes, Docker Swarm)

### Environment Variables

Lihat `.env.production` untuk konfigurasi lengkap. Minimal yang harus diset:

```env
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
```

## 🔐 Security Tips

- Jangan commit file `.env` ke repository
- Gunakan App Password untuk Gmail, bukan password akun utama
- Aktifkan 2FA di akun email
- Limit file size dan file types untuk mencegah abuse
- Implementasikan rate limiting di production

## 📄 License

ISC
