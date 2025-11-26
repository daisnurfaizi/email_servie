export interface EmailJobData {
  to: string | string[];
  subject: string;
  html?: string;
  text?: string;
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
  data?: EmailJobData;
  result?: EmailJobResult;
  failedReason?: string;
  attemptsMade?: number;
  createdAt?: Date;
  processedAt?: Date;
  finishedAt?: Date;
}
