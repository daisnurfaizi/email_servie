#!/bin/bash

# Email Service Docker Deployment Script

echo "🚀 Email Service Docker Deployment"
echo "=================================="

# Check if .env.production exists
if [ ! -f .env.production ]; then
    echo "⚠️  .env.production not found!"
    echo "Creating from template..."
    cp .env.production.example .env.production
    echo "✅ Please edit .env.production with your SMTP credentials"
    exit 1
fi

# Load environment variables
export $(cat .env.production | grep -v '^#' | xargs)

# Check required variables
if [ -z "$SMTP_USER" ] || [ -z "$SMTP_PASS" ]; then
    echo "❌ Error: SMTP_USER and SMTP_PASS must be set in .env.production"
    exit 1
fi

echo ""
echo "📦 Building Docker images..."
docker-compose build

echo ""
echo "🔄 Starting services..."
docker-compose up -d

echo ""
echo "⏳ Waiting for services to be healthy..."
sleep 10

# Check service health
echo ""
echo "🏥 Health Check:"
echo "- Redis:"
docker-compose exec -T redis redis-cli ping

echo "- Email API:"
curl -s http://localhost:3000/api/email/health | grep -q "success" && echo "✅ Healthy" || echo "❌ Unhealthy"

echo ""
echo "✅ Deployment complete!"
echo ""
echo "📊 Service URLs:"
echo "  - Email API: http://localhost:3000"
echo "  - API Docs: http://localhost:3000"
echo "  - Redis Commander: http://localhost:8081 (if monitoring enabled)"
echo ""
echo "📝 Useful commands:"
echo "  - View logs: docker-compose logs -f"
echo "  - View API logs: docker-compose logs -f email-api"
echo "  - View Redis logs: docker-compose logs -f redis"
echo "  - Stop services: docker-compose down"
echo "  - Restart: docker-compose restart"
echo ""
