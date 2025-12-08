import express, { Application, Request, Response, NextFunction } from "express";
import cors from "cors";
import swaggerUi from "swagger-ui-express";
import config from "./config/config";
import { swaggerSpec } from "./config/swagger";
import emailRoutes from "./routes/email.routes";
import { requestLogger } from "./middlewares/logger.middleware";
import logger from "./utils/logger";
import "./workers/email.worker"; // Initialize queue worker
import { bullBoardAdapter, bullBoardAuth } from "./config/bull-board"; // Bull Board monitoring
import fs from "fs";
import path from "path";

const app: Application = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(requestLogger);

// Create uploads directory if not exists
const uploadsDir = path.join(__dirname, "../uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Create templates directory if not exists
const templatesDir = path.join(__dirname, "../templates");
if (!fs.existsSync(templatesDir)) {
  fs.mkdirSync(templatesDir, { recursive: true });
  logger.warn("Templates directory created. Please add your template files.");
} else {
  // Verify template files exist
  const requiredTemplates = ["welcome.hbs", "notification.hbs"];
  const missingTemplates = requiredTemplates.filter(
    (template) => !fs.existsSync(path.join(templatesDir, template))
  );

  if (missingTemplates.length > 0) {
    logger.warn(`Missing template files: ${missingTemplates.join(", ")}`);
  } else {
    logger.info(`Templates verified: ${requiredTemplates.join(", ")} found`);
  }
}

// Create logs directory if not exists
const logsDir = path.join(__dirname, "../logs");
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

// Swagger Documentation
app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec, {
    customCss: ".swagger-ui .topbar { display: none }",
    customSiteTitle: "Email Service API Documentation",
  })
);

// Swagger JSON spec
app.get("/api-docs.json", (req: Request, res: Response) => {
  res.setHeader("Content-Type", "application/json");
  res.send(swaggerSpec);
});

// Bull Board - Queue Monitoring Dashboard (Protected)
app.use("/admin/queues", bullBoardAuth, bullBoardAdapter.getRouter());

// Routes
app.use("/api/email", emailRoutes);

// Root endpoint
app.get("/", (req: Request, res: Response) => {
  res.json({
    success: true,
    message: "Email Service API",
    version: "2.0.0",
    documentation: `${config.hostUrl}/api-docs`,
    monitoring: `${config.hostUrl}/admin/queues`,
    endpoints: {
      sendEmailSync: "POST /api/email/send",
      sendEmailAsync: "POST /api/email/send-async",
      getJobStatus: "GET /api/email/job/:jobId",
      retryJob: "POST /api/email/job/:jobId/retry",
      queueStats: "GET /api/email/queue/stats",
      healthCheck: "GET /api/email/health",
      queueMonitoring: "GET /admin/queues",
    },
  });
});

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: "Endpoint not found",
  });
});

// Error handler (must have 4 args for Express to recognize it)
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  logger.error("Unhandled error", {
    message: err.message,
    stack: (err as any).stack,
    url: req.url,
    method: req.method,
  });

  res.status(500).json({
    success: false,
    message: "Internal server error",
  });
});

// Start server
const PORT = config.port;
app.listen(PORT, () => {
  logger.info(`Email Service API started`, {
    port: PORT,
    environment: config.nodeEnv,
    smtpHost: config.smtp.host,
    redisHost: config.redis.host,
    redisPort: config.redis.port,
  });
  console.log(`✅ Email Service API running on port ${PORT}`);
  console.log(`✅ Email Service API running on port ${PORT}`);
  console.log(`📧 Environment: ${config.nodeEnv}`);
  console.log(`🔗 SMTP Host: ${config.smtp.host}`);
  console.log(`🔴 Redis: ${config.redis.host}:${config.redis.port}`);
  console.log(`📝 Logs directory: ${logsDir}`);
  console.log(`⚡ Queue worker: Active`);
  console.log(`📚 API Documentation: ${config.hostUrl}/api-docs`);
  console.log(`📊 Queue Monitoring: ${config.hostUrl}/admin/queues`);
});

export default app;
