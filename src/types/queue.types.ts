export interface EmailJobData {
  to: string | string[];
  subject: string;
  websiteName: string; // Required: Website/App name for monitoring
  html?: string;
  text?: string;
  from?: string; // Custom FROM email address
  fromName?: string; // Custom FROM display name
  cc?: string | string[];
  bcc?: string | string[];
  replyTo?: string;
  templateName?: string;
  templateData?: Record<string, any>;
  customHtml?: string;
  attachments?: Array<{
    filename: string;
    path?: string;
    content?: Buffer | string;
    contentType?: string;
  }>;
}

export interface EmailJobResult {
  success: boolean;
  messageId?: string;
  error?: string;
  timestamp: Date;
}

export enum JobStatus {
  WAITING = "waiting",
  ACTIVE = "active",
  COMPLETED = "completed",
  FAILED = "failed",
  DELAYED = "delayed",
}

export interface JobInfo {
  id: string;
  status: JobStatus;
  progress?: number;
  data?: EmailJobData | any; // Allow any for custom summary data
  result?: EmailJobResult;
  failedReason?: string;
  attemptsMade?: number;
  createdAt?: Date;
  processedAt?: Date;
  finishedAt?: Date;
}
