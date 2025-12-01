import { Job } from "bull";
import emailQueue from "../queues/email.queue";
import emailService from "../services/email.service";
import { EmailJobData, EmailJobResult } from "../types/queue.types";
import logger from "../utils/logger";

/**
 * Process email jobs from queue
 */
emailQueue.process(async (job: Job<EmailJobData>) => {
  const { data } = job;

  logger.info("Processing email job", {
    jobId: job.id,
    to: data.to,
    subject: data.subject,
    attempt: job.attemptsMade + 1,
  });

  // Update progress
  await job.progress(10);

  try {
    // Convert base64 attachments back to Buffer
    const attachments = data.attachments?.map((attachment) => ({
      ...attachment,
      content:
        typeof attachment.content === "string"
          ? Buffer.from(attachment.content, "base64")
          : attachment.content,
    }));

    let result;

    // Kirim email berdasarkan tipe
    if (data.templateName && data.templateData) {
      await job.progress(30);

      // Send with template
      result = await emailService.sendTemplateEmail(
        data.to,
        data.subject,
        data.templateName,
        data.templateData,
        {
          from: data.from,
          fromName: data.fromName,
          cc: data.cc,
          bcc: data.bcc,
          replyTo: data.replyTo,
          text: data.text,
          attachments: attachments,
        }
      );
    } else if (data.customHtml) {
      await job.progress(30);

      // Send with custom HTML
      result = await emailService.sendCustomHtmlEmail(
        data.to,
        data.subject,
        data.customHtml,
        data.templateData || {},
        {
          from: data.from,
          fromName: data.fromName,
          cc: data.cc,
          bcc: data.bcc,
          replyTo: data.replyTo,
          text: data.text,
          attachments: attachments,
        }
      );
    } else {
      await job.progress(30);

      // Send plain email
      result = await emailService.sendEmail({
        to: data.to,
        subject: data.subject,
        html: data.html,
        text: data.text,
        from: data.from,
        cc: data.cc,
        bcc: data.bcc,
        replyTo: data.replyTo,
        attachments: attachments,
      });
    }

    await job.progress(90);

    if (!result.success) {
      throw new Error(result.error || "Failed to send email");
    }

    await job.progress(100);

    const jobResult: EmailJobResult = {
      success: true,
      messageId: result.messageId,
      timestamp: new Date(),
    };

    logger.info("Email job processed successfully", {
      jobId: job.id,
      messageId: result.messageId,
      to: data.to,
      subject: data.subject,
    });

    return jobResult;
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";

    logger.error("Email job processing failed", {
      jobId: job.id,
      to: data.to,
      subject: data.subject,
      error: errorMessage,
      attempt: job.attemptsMade + 1,
    });

    // Throw error agar Bull bisa retry
    throw new Error(errorMessage);
  }
});

logger.info("Email queue processor initialized");

export default emailQueue;
