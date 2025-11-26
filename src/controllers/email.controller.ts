import { Request, Response } from "express";
import emailService from "../services/email.service";
import queueService from "../services/queue.service";
import { SendEmailRequest, EmailAttachment } from "../types/email.types";
import { EmailJobData } from "../types/queue.types";
import fs from "fs/promises";
import logger from "../utils/logger";

class EmailController {
  /**
   * Send email via queue (async - immediate response)
   */
  async sendEmailAsync(req: Request, res: Response): Promise<void> {
    try {
      const emailData: SendEmailRequest = req.body;
      const files = req.files as Express.Multer.File[] | undefined;

      // Prepare attachments dari uploaded files
      const attachments: EmailAttachment[] = [];
      if (files && files.length > 0) {
        // Convert files to base64 untuk queue (karena file path temporary)
        for (const file of files) {
          const content = await fs.readFile(file.path);
          attachments.push({
            filename: file.originalname,
            content: content,
            contentType: file.mimetype,
          });
        }

        // Clean up uploaded files setelah convert
        await this.cleanupFiles(files);
      }

      // Prepare job data
      const jobData: EmailJobData = {
        to: emailData.to,
        subject: emailData.subject,
        text: emailData.text,
        cc: emailData.cc,
        bcc: emailData.bcc,
        replyTo: emailData.replyTo,
        templateName: emailData.templateName,
        templateData: emailData.templateData,
        customHtml: emailData.customHtml,
        attachments: attachments.length > 0 ? attachments : undefined,
      };

      // Add to queue
      const result = await queueService.addEmailToQueue(jobData);

      res.status(202).json({
        success: true,
        message: "Email queued for sending",
        jobId: result.jobId,
        status: result.status,
      });
    } catch (error) {
      logger.error("Error in sendEmailAsync controller", {
        error: error instanceof Error ? error.message : "Unknown error",
        stack: error instanceof Error ? error.stack : undefined,
      });
      res.status(500).json({
        success: false,
        message: "Failed to queue email",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  /**
   * Send email endpoint (synchronous - waits for email to send)
   */
  async sendEmail(req: Request, res: Response): Promise<void> {
    try {
      const emailData: SendEmailRequest = req.body;
      const files = req.files as Express.Multer.File[] | undefined;

      // Prepare attachments dari uploaded files
      const attachments: EmailAttachment[] = [];
      if (files && files.length > 0) {
        for (const file of files) {
          attachments.push({
            filename: file.originalname,
            path: file.path,
            contentType: file.mimetype,
          });
        }
      }

      let result;

      // Kirim email berdasarkan tipe (template, custom HTML, atau text)
      if (emailData.templateName && emailData.templateData) {
        // Kirim dengan template
        result = await emailService.sendTemplateEmail(
          emailData.to,
          emailData.subject,
          emailData.templateName,
          emailData.templateData,
          {
            cc: emailData.cc,
            bcc: emailData.bcc,
            replyTo: emailData.replyTo,
            text: emailData.text,
            attachments,
          }
        );
      } else if (emailData.customHtml) {
        // Kirim dengan custom HTML
        result = await emailService.sendCustomHtmlEmail(
          emailData.to,
          emailData.subject,
          emailData.customHtml,
          emailData.templateData || {},
          {
            cc: emailData.cc,
            bcc: emailData.bcc,
            replyTo: emailData.replyTo,
            text: emailData.text,
            attachments,
          }
        );
      } else {
        // Kirim dengan text biasa
        result = await emailService.sendEmail({
          to: emailData.to,
          subject: emailData.subject,
          text: emailData.text,
          cc: emailData.cc,
          bcc: emailData.bcc,
          replyTo: emailData.replyTo,
          attachments,
        });
      }

      // Clean up uploaded files setelah email terkirim
      if (files && files.length > 0) {
        await this.cleanupFiles(files);
      }

      res.status(result.success ? 200 : 500).json(result);
    } catch (error) {
      logger.error("Error in sendEmail controller", {
        error: error instanceof Error ? error.message : "Unknown error",
        stack: error instanceof Error ? error.stack : undefined,
      });
      res.status(500).json({
        success: false,
        message: "Internal server error",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  /**
   * Get job status by ID
   */
  async getJobStatus(req: Request, res: Response): Promise<void> {
    try {
      const { jobId } = req.params;

      const jobInfo = await queueService.getJobStatus(jobId);

      if (!jobInfo) {
        res.status(404).json({
          success: false,
          message: "Job not found",
        });
        return;
      }

      res.status(200).json({
        success: true,
        job: jobInfo,
      });
    } catch (error) {
      logger.error("Error getting job status", {
        error: error instanceof Error ? error.message : "Unknown error",
      });
      res.status(500).json({
        success: false,
        message: "Failed to get job status",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  /**
   * Get queue statistics
   */
  async getQueueStats(req: Request, res: Response): Promise<void> {
    try {
      const stats = await queueService.getQueueStats();

      res.status(200).json({
        success: true,
        stats,
      });
    } catch (error) {
      logger.error("Error getting queue stats", {
        error: error instanceof Error ? error.message : "Unknown error",
      });
      res.status(500).json({
        success: false,
        message: "Failed to get queue stats",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  /**
   * Retry failed job
   */
  async retryJob(req: Request, res: Response): Promise<void> {
    try {
      const { jobId } = req.params;

      await queueService.retryJob(jobId);

      res.status(200).json({
        success: true,
        message: "Job queued for retry",
        jobId,
      });
    } catch (error) {
      logger.error("Error retrying job", {
        error: error instanceof Error ? error.message : "Unknown error",
      });
      res.status(500).json({
        success: false,
        message: "Failed to retry job",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  /**
   * Health check untuk email service
   */
  async healthCheck(req: Request, res: Response): Promise<void> {
    try {
      const isConnected = await emailService.verifyConnection();

      res.status(isConnected ? 200 : 503).json({
        success: isConnected,
        message: isConnected
          ? "Email service is healthy"
          : "Email service connection failed",
        smtp: {
          host: process.env.SMTP_HOST,
          port: process.env.SMTP_PORT,
          connected: isConnected,
        },
      });
    } catch (error) {
      res.status(503).json({
        success: false,
        message: "Email service health check failed",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  /**
   * Clean up temporary uploaded files
   */
  private async cleanupFiles(files: Express.Multer.File[]): Promise<void> {
    for (const file of files) {
      try {
        await fs.unlink(file.path);
        logger.debug(`Deleted temporary file: ${file.path}`);
      } catch (error) {
        logger.warn(`Failed to delete file ${file.path}`, { error });
      }
    }
  }
}

export default new EmailController();
