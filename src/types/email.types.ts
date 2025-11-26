export interface EmailAttachment {
  filename: string;
  path?: string;
  content?: Buffer | string;
  contentType?: string;
}

export interface EmailOptions {
  to: string | string[];
  subject: string;
  html?: string;
  text?: string;
  from?: string;
  cc?: string | string[];
  bcc?: string | string[];
  attachments?: EmailAttachment[];
  replyTo?: string;
}

export interface EmailTemplate {
  templateName?: string;
  templateData?: Record<string, any>;
  customHtml?: string;
}

export interface SendEmailRequest extends EmailTemplate {
  to: string | string[];
  subject: string;
  cc?: string | string[];
  bcc?: string | string[];
  replyTo?: string;
  text?: string;
}

export interface EmailResponse {
  success: boolean;
  messageId?: string;
  message: string;
  error?: string;
}
