import dotenv from "dotenv";

dotenv.config();

interface Config {
  port: number;
  nodeEnv: string;
  hostUrl: string;
  hostUrlStaging?: string;
  hostUrlProduction?: string;
  smtp: {
    host: string;
    port: number;
    secure: boolean;
    auth: {
      user: string;
      pass: string;
    };
  };
  email: {
    defaultFrom: string;
    defaultFromName: string;
  };
  upload: {
    maxFileSize: number;
    allowedFileTypes: string[];
  };
  redis: {
    host: string;
    port: number;
    password?: string;
    db: number;
  };
  queue: {
    attempts: number;
    backoff: {
      type: string;
      delay: number;
    };
  };
  monitoring: {
    username: string;
    password: string;
  };
}

const config: Config = {
  port: parseInt(process.env.PORT || "3000", 10),
  nodeEnv: process.env.NODE_ENV || "development",
  hostUrl:
    process.env.HOST_URL || `http://localhost:${process.env.PORT || "3000"}`,
  hostUrlStaging: process.env.HOST_URL_STAGING,
  hostUrlProduction: process.env.HOST_URL_PRODUCTION,
  smtp: {
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port: parseInt(process.env.SMTP_PORT || "587", 10),
    secure: process.env.SMTP_SECURE === "true",
    auth: {
      user: process.env.SMTP_USER || "",
      pass: process.env.SMTP_PASS || "",
    },
  },
  email: {
    defaultFrom: process.env.DEFAULT_FROM_EMAIL || "noreply@example.com",
    defaultFromName: process.env.DEFAULT_FROM_NAME || "Email Service",
  },
  upload: {
    maxFileSize: parseInt(process.env.MAX_FILE_SIZE || "10485760", 10), // 10MB default
    allowedFileTypes: (
      process.env.ALLOWED_FILE_TYPES ||
      "pdf,doc,docx,jpg,jpeg,png,gif,txt,csv,xlsx"
    ).split(","),
  },
  redis: {
    host: process.env.REDIS_HOST || "localhost",
    port: parseInt(process.env.REDIS_PORT || "6379", 10),
    password: process.env.REDIS_PASSWORD || undefined,
    db: parseInt(process.env.REDIS_DB || "0", 10),
  },
  queue: {
    attempts: parseInt(process.env.QUEUE_ATTEMPTS || "3", 10),
    backoff: {
      type: process.env.QUEUE_BACKOFF_TYPE || "exponential",
      delay: parseInt(process.env.QUEUE_BACKOFF_DELAY || "5000", 10),
    },
  },
  monitoring: {
    username: process.env.MONITORING_USERNAME || "admin",
    password: process.env.MONITORING_PASSWORD || "",
  },
};

export default config;
