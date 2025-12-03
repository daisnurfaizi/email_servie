import emailQueue from "../queues/email.queue";
import {
  EmailJobData,
  EmailJobResult,
  JobStatus,
  JobInfo,
} from "../types/queue.types";
import logger from "../utils/logger";

class QueueService {
  /**
   * Add email to queue
   */
  async addEmailToQueue(
    emailData: EmailJobData,
    options?: {
      priority?: number;
      delay?: number;
      jobId?: string;
    }
  ): Promise<{ jobId: string; status: string }> {
    try {
      const job = await emailQueue.add(emailData, {
        priority: options?.priority,
        delay: options?.delay,
        jobId: options?.jobId,
      });

      logger.info("Email added to queue", {
        jobId: job.id,
        to: emailData.to,
        subject: emailData.subject,
        priority: options?.priority,
        delay: options?.delay,
      });

      return {
        jobId: job.id!.toString(),
        status: "queued",
      };
    } catch (error) {
      logger.error("Failed to add email to queue", {
        error: error instanceof Error ? error.message : "Unknown error",
        emailData,
      });
      throw error;
    }
  }

  /**
   * Get job status
   */
  async getJobStatus(jobId: string): Promise<JobInfo | null> {
    try {
      const job = await emailQueue.getJob(jobId);

      if (!job) {
        return null;
      }

      const state = await job.getState();
      const progress = job.progress();

      const jobInfo: JobInfo = {
        id: job.id!.toString(),
        status: state as JobStatus,
        progress: typeof progress === "number" ? progress : undefined,
        data: {
          to: job.data.to,
          subject: job.data.subject,
          websiteName: job.data.websiteName,
          from: job.data.from,
          fromName: job.data.fromName,
          // Don't return large fields like attachments to avoid slow response
          hasAttachments: !!(
            job.data.attachments && job.data.attachments.length > 0
          ),
        },
        attemptsMade: job.attemptsMade,
        createdAt: new Date(job.timestamp),
        processedAt: job.processedOn ? new Date(job.processedOn) : undefined,
        finishedAt: job.finishedOn ? new Date(job.finishedOn) : undefined,
      };

      if (state === "completed") {
        jobInfo.result = job.returnvalue as EmailJobResult;
      } else if (state === "failed") {
        jobInfo.failedReason = job.failedReason;
      }

      return jobInfo;
    } catch (error) {
      logger.error("Failed to get job status", {
        jobId,
        error: error instanceof Error ? error.message : "Unknown error",
      });
      throw error;
    }
  }

  /**
   * Get queue statistics
   */
  async getQueueStats() {
    try {
      const [waiting, active, completed, failed, delayed] = await Promise.all([
        emailQueue.getWaitingCount(),
        emailQueue.getActiveCount(),
        emailQueue.getCompletedCount(),
        emailQueue.getFailedCount(),
        emailQueue.getDelayedCount(),
      ]);

      return {
        waiting,
        active,
        completed,
        failed,
        delayed,
        total: waiting + active + completed + failed + delayed,
      };
    } catch (error) {
      logger.error("Failed to get queue stats", {
        error: error instanceof Error ? error.message : "Unknown error",
      });
      throw error;
    }
  }

  /**
   * Get job counts by status
   */
  async getJobCounts() {
    try {
      const [waiting, active, completed, failed, delayed, paused] =
        await Promise.all([
          emailQueue.getWaitingCount(),
          emailQueue.getActiveCount(),
          emailQueue.getCompletedCount(),
          emailQueue.getFailedCount(),
          emailQueue.getDelayedCount(),
          emailQueue.getPausedCount(),
        ]);

      return {
        waiting,
        active,
        completed,
        failed,
        delayed,
        paused,
      };
    } catch (error) {
      logger.error("Failed to get job counts", {
        error: error instanceof Error ? error.message : "Unknown error",
      });
      throw error;
    }
  }

  /**
   * Retry failed job
   */
  async retryJob(jobId: string): Promise<void> {
    try {
      const job = await emailQueue.getJob(jobId);

      if (!job) {
        throw new Error("Job not found");
      }

      await job.retry();

      logger.info("Job retried", { jobId });
    } catch (error) {
      logger.error("Failed to retry job", {
        jobId,
        error: error instanceof Error ? error.message : "Unknown error",
      });
      throw error;
    }
  }

  /**
   * Remove job from queue
   */
  async removeJob(jobId: string): Promise<void> {
    try {
      const job = await emailQueue.getJob(jobId);

      if (!job) {
        throw new Error("Job not found");
      }

      await job.remove();

      logger.info("Job removed", { jobId });
    } catch (error) {
      logger.error("Failed to remove job", {
        jobId,
        error: error instanceof Error ? error.message : "Unknown error",
      });
      throw error;
    }
  }

  /**
   * Clean old jobs
   */
  async cleanOldJobs(grace: number = 86400000): Promise<void> {
    try {
      await emailQueue.clean(grace, "completed");
      await emailQueue.clean(grace * 7, "failed"); // Keep failed jobs longer

      logger.info("Old jobs cleaned", { grace });
    } catch (error) {
      logger.error("Failed to clean old jobs", {
        error: error instanceof Error ? error.message : "Unknown error",
      });
      throw error;
    }
  }
}

export default new QueueService();
