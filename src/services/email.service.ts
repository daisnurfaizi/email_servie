import nodemailer, { Transporter } from "nodemailer";
import config from "../config/config";
import { EmailOptions, EmailResponse } from "../types/email.types";
import templateService from "./template.service";
import logger, { logEmailSent, logEmailFailed } from "../utils/logger";

class EmailService {
  private transporter: Transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: config.smtp.host,
      port: config.smtp.port,
      secure: config.smtp.secure,
      auth: {
        user: config.smtp.auth.user,
        pass: config.smtp.auth.pass,
      },
    });

    // Register Handlebars helpers
    templateService.registerHelpers();
  }

  /**
   * Verify SMTP connection
   */
  async verifyConnection(): Promise<boolean> {
    try {
      await this.transporter.verify();
      logger.info("SMTP connection verified successfully");
      return true;
    } catch (error) {
      logger.error("SMTP connection error", { error });
      return false;
    }
  }

  /**
   * Send email dengan options lengkap
   */
  async sendEmail(options: EmailOptions): Promise<EmailResponse> {
    try {
      // Build FROM field: use custom if provided, otherwise use defaults
      let fromField: string;
      if (options.from && options.fromName) {
        // Both email and name provided
        fromField = `${options.fromName} <${options.from}>`;
      } else if (options.from) {
        // Only email provided
        fromField = options.from;
      } else {
        // Use defaults
        fromField = `${config.email.defaultFromName} <${config.email.defaultFrom}>`;
      }

      const mailOptions = {
        from: fromField,
        to: Array.isArray(options.to) ? options.to.join(", ") : options.to,
        cc: options.cc
          ? Array.isArray(options.cc)
            ? options.cc.join(", ")
            : options.cc
          : undefined,
        bcc: options.bcc
          ? Array.isArray(options.bcc)
            ? options.bcc.join(", ")
            : options.bcc
          : undefined,
        subject: options.subject,
        text: options.text,
        html: options.html,
        replyTo: options.replyTo,
        attachments: options.attachments,
      };

      const info = await this.transporter.sendMail(mailOptions);

      // Log email sent
      logEmailSent({
        to: options.to,
        subject: options.subject,
        messageId: info.messageId,
        hasAttachments: (options.attachments?.length || 0) > 0,
        success: true,
      });

      return {
        success: true,
        messageId: info.messageId,
        message: "Email sent successfully",
      };
    } catch (error) {
      // Log email failed
      logEmailFailed({
        to: options.to,
        subject: options.subject,
        error: error instanceof Error ? error.message : "Unknown error",
      });

      return {
        success: false,
        message: "Failed to send email",
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  /**
   * Send email dengan template
   */
  async sendTemplateEmail(
    to: string | string[],
    subject: string,
    templateName: string,
    templateData: Record<string, any>,
    options?: Partial<EmailOptions>
  ): Promise<EmailResponse> {
    try {
      const html = await templateService.renderTemplate(
        templateName,
        templateData
      );

      const result = await this.sendEmail({
        to,
        subject,
        html,
        ...options,
      });

      // Log template email
      if (result.success) {
        logger.info("Template email sent", { templateName, to, subject });
      }

      return result;
    } catch (error) {
      logger.error("Error sending template email", {
        error: error instanceof Error ? error.message : "Unknown error",
        templateName,
        to,
        subject,
      });
      return {
        success: false,
        message: "Failed to send template email",
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  /**
   * Send email dengan custom HTML
   */
  async sendCustomHtmlEmail(
    to: string | string[],
    subject: string,
    htmlString: string,
    templateData: Record<string, any> = {},
    options?: Partial<EmailOptions>
  ): Promise<EmailResponse> {
    try {
      const html = templateService.renderCustomTemplate(
        htmlString,
        templateData
      );

      const result = await this.sendEmail({
        to,
        subject,
        html,
        ...options,
      });

      // Log custom HTML email
      if (result.success) {
        logger.info("Custom HTML email sent", { to, subject });
      }

      return result;
    } catch (error) {
      logger.error("Error sending custom HTML email", {
        error: error instanceof Error ? error.message : "Unknown error",
        to,
        subject,
      });
      return {
        success: false,
        message: "Failed to send custom HTML email",
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }
}

export default new EmailService();
