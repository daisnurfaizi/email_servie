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
  fromName?: string; // Custom FROM display name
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
  from?: string; // Custom FROM email address
  fromName?: string; // Custom FROM display name
  websiteName: string; // Required: Website/App name for monitoring
  cc?: string | string[];
  bcc?: string | string[];
  replyTo?: string;
  text?: string;
  attachments?: EmailAttachment[]; // Support attachments via JSON (base64)
}

export interface EmailResponse {
  success: boolean;
  messageId?: string;
  message: string;
  error?: string;
}
