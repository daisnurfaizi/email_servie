# 📊 Email Service Monitoring Guide

## Monitoring Tools yang Tersedia

Email Service dilengkapi dengan **3 tools monitoring** untuk memantau queue, logs, dan performa email:

---

## 1. 🎯 Bull Board (Real-time Queue Dashboard)

Dashboard visual untuk monitoring queue secara real-time.

### URL

```
http://localhost:3000/admin/queues
```

### Fitur:

- ✅ **Real-time Queue Monitoring** - Lihat job yang sedang berjalan
- ✅ **Job Status** - Waiting, Active, Completed, Failed, Delayed
- ✅ **Job Details** - Inspect data setiap job (to, subject, attachments)
- ✅ **Job Actions** - Retry, Remove, atau Clean jobs
- ✅ **Performance Metrics** - Processing time per job
- ✅ **Search & Filter** - Cari job berdasarkan ID atau status
- ✅ **Automatic Refresh** - Update setiap beberapa detik

### Screenshot Preview:

```
┌─────────────────────────────────────────────────┐
│ Bull Board - Email Queue                       │
├─────────────────────────────────────────────────┤
│ Waiting: 5   Active: 2   Completed: 1,234      │
│ Failed: 12   Delayed: 3   Paused: 0            │
├─────────────────────────────────────────────────┤
│ Job ID          │ Status    │ Progress │ Actions│
│ 12345          │ Active    │ 50%      │ [View] │
│ 12344          │ Completed │ 100%     │ [View] │
│ 12343          │ Failed    │ 0%       │ [Retry]│
└─────────────────────────────────────────────────┘
```

### Cara Menggunakan:

1. Buka browser: `http://localhost:3000/admin/queues`
2. Klik tab **"email"** untuk melihat queue
3. Pilih status filter: All, Waiting, Active, Completed, Failed
4. Klik job untuk melihat detail lengkap
5. Gunakan action buttons untuk retry/remove job

---

## 2. 📈 Queue Metrics API

Endpoint API untuk mendapatkan statistik dan metrics queue.

### Endpoints:

#### **GET /api/email/queue/stats**

Statistik dasar queue.

**Response:**

```json
{
  "success": true,
  "stats": {
    "waiting": 5,
    "active": 2,
    "completed": 1234,
    "failed": 12,
    "delayed": 3,
    "total": 1256
  }
}
```

**cURL:**

```bash
curl http://localhost:3000/api/email/queue/stats
```

---

#### **GET /api/email/queue/metrics**

Metrics detail dengan performance statistics.

**Response:**

```json
{
  "success": true,
  "metrics": {
    "waiting": 5,
    "active": 2,
    "completed": 1234,
    "failed": 12,
    "delayed": 3,
    "total": 1256,
    "jobs": {
      "waiting": 5,
      "active": 2,
      "completed": 1234,
      "failed": 12,
      "delayed": 3,
      "paused": 0
    },
    "performance": {
      "completedRate": 99.03,
      "failureRate": 0.97
    },
    "timestamp": "2025-12-02T02:51:30.123Z"
  }
}
```

**cURL:**

```bash
curl http://localhost:3000/api/email/queue/metrics
```

---

## 3. 📝 Log Files

Log file tersimpan di folder `logs/` dengan rotasi harian.

### Log Files:

```
logs/
├── application-%DATE%.log      # Semua log (info, warn, error)
├── error-%DATE%.log            # Error logs only
└── combined-%DATE%.log         # Combined logs
```

### Format Log:

```json
{
  "level": "info",
  "message": "Email sent successfully",
  "timestamp": "2025-12-02T02:51:30.123Z",
  "jobId": "12345",
  "to": "user@example.com",
  "subject": "Test Email",
  "messageId": "<abc123@smtp.mailtrap.io>"
}
```

### Membaca Log:

#### **Real-time Log Monitoring:**

```bash
# Tail logs (follow new entries)
docker exec -it email-service-api tail -f logs/application-2025-12-02.log

# Last 100 lines
docker exec -it email-service-api tail -n 100 logs/application-2025-12-02.log

# Grep untuk error
docker exec -it email-service-api grep "error" logs/application-2025-12-02.log

# Grep untuk job tertentu
docker exec -it email-service-api grep "jobId\":\"12345" logs/application-2025-12-02.log
```

#### **Filter Log Berdasarkan Level:**

```bash
# Error logs only
docker exec -it email-service-api cat logs/error-2025-12-02.log

# Semua level
docker exec -it email-service-api cat logs/combined-2025-12-02.log
```

#### **Statistik dari Log:**

```bash
# Count total emails sent today
docker exec -it email-service-api grep "Email sent successfully" logs/application-2025-12-02.log | wc -l

# Count failed emails
docker exec -it email-service-api grep "Failed to send email" logs/error-2025-12-02.log | wc -l

# Count by recipient
docker exec -it email-service-api grep "to\":\"user@example.com" logs/application-2025-12-02.log | wc -l
```

---

## 4. 🔴 Redis Commander (Optional)

Redis GUI untuk monitoring queue database.

### Enable Redis Commander:

```bash
docker-compose --profile monitoring up -d
```

### URL:

```
http://localhost:8081
```

### Fitur:

- ✅ Browse Redis keys
- ✅ View queue data structure
- ✅ Monitor memory usage
- ✅ Execute Redis commands

---

## 📊 Monitoring Dashboard Overview

### Ringkasan Endpoint Monitoring:

| Tool                | URL                                  | Purpose                           |
| ------------------- | ------------------------------------ | --------------------------------- |
| **Bull Board**      | `http://localhost:3000/admin/queues` | Real-time queue visual dashboard  |
| **Queue Stats**     | `GET /api/email/queue/stats`         | Basic queue statistics API        |
| **Queue Metrics**   | `GET /api/email/queue/metrics`       | Detailed metrics with performance |
| **Job Status**      | `GET /api/email/job/:jobId`          | Individual job status             |
| **Health Check**    | `GET /api/email/health`              | Service health status             |
| **Swagger Docs**    | `http://localhost:3000/api-docs`     | API documentation                 |
| **Redis Commander** | `http://localhost:8081`              | Redis database GUI (optional)     |
| **Log Files**       | `./logs/`                            | Persistent log files              |

---

## 🎯 Use Cases

### 1. Monitor Queue Real-time

**Scenario:** Ingin melihat berapa email yang sedang dalam queue

```
→ Buka: http://localhost:3000/admin/queues
→ Lihat: Waiting, Active, Completed counts
```

### 2. Check Email Berhasil Dikirim

**Scenario:** Berapa email yang berhasil dikirim hari ini?

**Method 1 - Bull Board:**

```
→ Buka: http://localhost:3000/admin/queues
→ Filter: Completed
→ Lihat count
```

**Method 2 - API:**

```bash
curl http://localhost:3000/api/email/queue/metrics
# Lihat: metrics.jobs.completed
```

**Method 3 - Log:**

```bash
docker exec -it email-service-api grep "Email sent successfully" logs/application-2025-12-02.log | wc -l
```

### 3. Debug Failed Email

**Scenario:** Email gagal dikirim, cari penyebabnya

**Step 1 - Lihat failed jobs:**

```
→ Buka: http://localhost:3000/admin/queues
→ Filter: Failed
→ Klik job untuk lihat error message
```

**Step 2 - Check logs:**

```bash
docker exec -it email-service-api cat logs/error-2025-12-02.log
```

**Step 3 - Retry job:**

```bash
curl -X POST http://localhost:3000/api/email/job/12345/retry
```

### 4. Performance Monitoring

**Scenario:** Monitor success rate dan failure rate

```bash
curl http://localhost:3000/api/email/queue/metrics
```

Response:

```json
{
  "performance": {
    "completedRate": 99.03, // 99.03% success
    "failureRate": 0.97 // 0.97% failure
  }
}
```

### 5. Find Specific Email Job

**Scenario:** User komplain email belum diterima, cari jobnya

**Method 1 - By Job ID:**

```bash
curl http://localhost:3000/api/email/job/12345
```

**Method 2 - Search di Bull Board:**

```
→ Buka: http://localhost:3000/admin/queues
→ Search bar: masukkan job ID
```

**Method 3 - Grep logs:**

```bash
docker exec -it email-service-api grep "user@example.com" logs/application-2025-12-02.log
```

---

## 🚨 Alerts & Notifications

### Setup Alert untuk Failed Jobs

**Option 1 - Manual Check (Cron Job):**

```bash
# Check every 5 minutes
*/5 * * * * curl http://localhost:3000/api/email/queue/metrics | jq '.metrics.jobs.failed'
```

**Option 2 - Log Monitoring:**

```bash
# Alert jika ada error
watch -n 30 'docker exec email-service-api grep "error" logs/error-$(date +%Y-%m-%d).log | tail -n 5'
```

---

## 📦 Export Data untuk Analisis

### Export Queue Metrics ke JSON:

```bash
curl http://localhost:3000/api/email/queue/metrics > metrics-$(date +%Y-%m-%d).json
```

### Export Logs:

```bash
docker cp email-service-api:/app/logs/application-2025-12-02.log ./exported-logs/
```

### Generate Report:

```bash
# Count emails per hour
docker exec -it email-service-api awk -F'[T:]' '/"Email sent successfully"/ {print $2}' logs/application-2025-12-02.log | sort | uniq -c
```

---

## 🔧 Troubleshooting

### Issue: Bull Board tidak bisa diakses

```bash
# Check container status
docker ps | grep email-service-api

# Check logs
docker logs email-service-api

# Restart container
docker-compose restart email-api
```

### Issue: Log files tidak ada

```bash
# Create logs directory
docker exec -it email-service-api mkdir -p /app/logs

# Restart to regenerate logs
docker-compose restart email-api
```

### Issue: Metrics menunjukkan banyak failed jobs

```bash
# Get failed job details
curl http://localhost:3000/api/email/queue/stats

# Check error logs
docker exec -it email-service-api cat logs/error-$(date +%Y-%m-%d).log

# Check SMTP connection
curl http://localhost:3000/api/email/health
```

---

## 📚 Best Practices

1. ✅ **Check Bull Board daily** - Monitor queue health
2. ✅ **Review error logs weekly** - Identify patterns
3. ✅ **Monitor metrics endpoint** - Track performance trends
4. ✅ **Set up log rotation** - Already configured (daily rotation)
5. ✅ **Retry failed jobs** - Use Bull Board or API
6. ✅ **Clean old jobs** - Remove completed jobs > 24 hours
7. ✅ **Backup logs** - Export important logs periodically

---

## 🎉 Quick Start Monitoring

```bash
# 1. Start services
docker-compose up -d

# 2. Open Bull Board
start http://localhost:3000/admin/queues

# 3. Check metrics
curl http://localhost:3000/api/email/queue/metrics

# 4. Tail logs
docker exec -it email-service-api tail -f logs/application-$(date +%Y-%m-%d).log

# 5. Send test email
curl -X POST http://localhost:3000/api/email/send-async \
  -H "Content-Type: application/json" \
  -d '{"to":"test@example.com","subject":"Test","text":"Hello"}'

# 6. Watch it in Bull Board! 🎉
```

Sekarang Anda memiliki monitoring lengkap untuk Email Service! 📊✨
