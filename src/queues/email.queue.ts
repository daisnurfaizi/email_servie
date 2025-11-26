import Queue from "bull";
import config from "../config/config";
import { EmailJobData, EmailJobResult } from "../types/queue.types";
import logger from "../utils/logger";

// Create email queue
export const emailQueue = new Queue<EmailJobData>("email-queue", {
  redis: {
    host: config.redis.host,
    port: config.redis.port,
    password: config.redis.password,
    db: config.redis.db,
  },
  defaultJobOptions: {
    attempts: config.queue.attempts,
    backoff: {
      type: config.queue.backoff.type as "fixed" | "exponential",
      delay: config.queue.backoff.delay,
    },
    removeOnComplete: {
      age: 86400, // Keep completed jobs for 24 hours
      count: 1000, // Keep max 1000 completed jobs
    },
    removeOnFail: {
      age: 604800, // Keep failed jobs for 7 days
    },
  },
});

// Queue event handlers
emailQueue.on("completed", (job, result: EmailJobResult) => {
  logger.info("Email job completed", {
    jobId: job.id,
    to: job.data.to,
    subject: job.data.subject,
    messageId: result.messageId,
    duration: job.finishedOn! - job.processedOn!,
  });
});

emailQueue.on("failed", (job, err) => {
  logger.error("Email job failed", {
    jobId: job?.id,
    to: job?.data?.to,
    subject: job?.data?.subject,
    error: err.message,
    attemptsMade: job?.attemptsMade,
    stackTrace: err.stack,
  });
});

emailQueue.on("error", (error) => {
  logger.error("Queue error", {
    error: error.message,
    stack: error.stack,
  });
});

emailQueue.on("waiting", (jobId) => {
  logger.debug("Job waiting", { jobId });
});

emailQueue.on("active", (job) => {
  logger.debug("Job active", {
    jobId: job.id,
    to: job.data.to,
    subject: job.data.subject,
  });
});

emailQueue.on("stalled", (job) => {
  logger.warn("Job stalled", {
    jobId: job.id,
    to: job.data.to,
    subject: job.data.subject,
  });
});

// Graceful shutdown
process.on("SIGTERM", async () => {
  logger.info("SIGTERM received, closing email queue...");
  await emailQueue.close();
});

export default emailQueue;
