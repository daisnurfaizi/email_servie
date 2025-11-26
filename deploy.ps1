# Email Service Docker Deployment Script (Windows)

Write-Host "ðŸš€ Email Service Docker Deployment" -ForegroundColor Cyan
Write-Host "==================================" -ForegroundColor Cyan
Write-Host ""

# Check if .env.production exists
if (-not (Test-Path .env.production)) {
    Write-Host "âš ï¸  .env.production not found!" -ForegroundColor Yellow
    Write-Host "Creating from template..." -ForegroundColor Yellow
    Copy-Item .env.production.example .env.production
    Write-Host "âœ… Please edit .env.production with your SMTP credentials" -ForegroundColor Green
    exit 1
}

# Load and check environment variables
$envContent = Get-Content .env.production | Where-Object { $_ -notmatch '^#' -and $_ -match '=' }
$envVars = @{}
foreach ($line in $envContent) {
    $parts = $line -split '=', 2
    if ($parts.Count -eq 2) {
        $envVars[$parts[0].Trim()] = $parts[1].Trim()
    }
}

if ([string]::IsNullOrWhiteSpace($envVars['SMTP_USER']) -or [string]::IsNullOrWhiteSpace($envVars['SMTP_PASS'])) {
    Write-Host "âŒ Error: SMTP_USER and SMTP_PASS must be set in .env.production" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "ðŸ“¦ Building Docker images..." -ForegroundColor Yellow
docker-compose build

if ($LASTEXITCODE -ne 0) {
    Write-Host "âŒ Build failed!" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "ðŸ”„ Starting services..." -ForegroundColor Yellow
docker-compose up -d

if ($LASTEXITCODE -ne 0) {
    Write-Host "âŒ Failed to start services!" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "â³ Waiting for services to be healthy..." -ForegroundColor Yellow
Start-Sleep -Seconds 10

# Check service health
Write-Host ""
Write-Host "ðŸ¥ Health Check:" -ForegroundColor Cyan

Write-Host "- Redis:" -NoNewline
$redisHealth = docker-compose exec -T redis redis-cli ping 2>$null
if ($redisHealth -match "PONG") {
    Write-Host " âœ… Healthy" -ForegroundColor Green
} else {
    Write-Host " âŒ Unhealthy" -ForegroundColor Red
}

Write-Host "- Email API:" -NoNewline
try {
    $apiHealth = Invoke-RestMethod -Uri "http://localhost:3000/api/email/health" -TimeoutSec 5
    if ($apiHealth.success) {
        Write-Host " âœ… Healthy" -ForegroundColor Green
    } else {
        Write-Host " âŒ Unhealthy" -ForegroundColor Red
    }
} catch {
    Write-Host " âŒ Unhealthy" -ForegroundColor Red
}

Write-Host ""
Write-Host "âœ… Deployment complete!" -ForegroundColor Green
Write-Host ""
Write-Host "ðŸ“Š Service URLs:" -ForegroundColor Cyan
Write-Host "  - Email API: http://localhost:3000"
Write-Host "  - API Docs: http://localhost:3000"
Write-Host "  - Redis Commander: http://localhost:8081 (if monitoring enabled)"
Write-Host ""
Write-Host "ðŸ“ Useful commands:" -ForegroundColor Cyan
Write-Host "  - View logs: docker-compose logs -f"
Write-Host "  - View API logs: docker-compose logs -f email-api"
Write-Host "  - View Redis logs: docker-compose logs -f redis"
Write-Host "  - Stop services: docker-compose down"
Write-Host "  - Restart: docker-compose restart"
Write-Host "  - View queue stats: curl http://localhost:3000/api/email/queue/stats"
Write-Host ""

