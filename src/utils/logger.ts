import winston from "winston";
import DailyRotateFile from "winston-daily-rotate-file";
import path from "path";
import config from "../config/config";

// Define log format
const logFormat = winston.format.combine(
  winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
  winston.format.errors({ stack: true }),
  winston.format.splat(),
  winston.format.json()
);

// Console format untuk development
const consoleFormat = winston.format.combine(
  winston.format.colorize(),
  winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
  winston.format.printf(({ timestamp, level, message, ...meta }) => {
    let msg = `${timestamp} [${level}]: ${message}`;
    if (Object.keys(meta).length > 0) {
      msg += ` ${JSON.stringify(meta)}`;
    }
    return msg;
  })
);

// Create logs directory
const logsDir = path.join(__dirname, "../../logs");

// Transport untuk error logs
const errorFileTransport = new DailyRotateFile({
  filename: path.join(logsDir, "error-%DATE%.log"),
  datePattern: "YYYY-MM-DD",
  level: "error",
  maxSize: "20m",
  maxFiles: "14d",
  format: logFormat,
});

// Transport untuk combined logs
const combinedFileTransport = new DailyRotateFile({
  filename: path.join(logsDir, "combined-%DATE%.log"),
  datePattern: "YYYY-MM-DD",
  maxSize: "20m",
  maxFiles: "14d",
  format: logFormat,
});

// Transport untuk email activity logs
const emailActivityTransport = new DailyRotateFile({
  filename: path.join(logsDir, "email-activity-%DATE%.log"),
  datePattern: "YYYY-MM-DD",
  level: "info",
  maxSize: "20m",
  maxFiles: "30d",
  format: logFormat,
});

// Create logger instance
const logger = winston.createLogger({
  level: config.nodeEnv === "development" ? "debug" : "info",
  format: logFormat,
  transports: [
    errorFileTransport,
    combinedFileTransport,
    emailActivityTransport,
  ],
  exceptionHandlers: [
    new DailyRotateFile({
      filename: path.join(logsDir, "exceptions-%DATE%.log"),
      datePattern: "YYYY-MM-DD",
      maxSize: "20m",
      maxFiles: "14d",
    }),
  ],
  rejectionHandlers: [
    new DailyRotateFile({
      filename: path.join(logsDir, "rejections-%DATE%.log"),
      datePattern: "YYYY-MM-DD",
      maxSize: "20m",
      maxFiles: "14d",
    }),
  ],
});

// Add console transport untuk development
if (config.nodeEnv === "development") {
  logger.add(
    new winston.transports.Console({
      format: consoleFormat,
    })
  );
}

// Helper functions untuk logging specific events
export const logEmailSent = (data: {
  to: string | string[];
  subject: string;
  messageId?: string;
  templateName?: string;
  hasAttachments: boolean;
  success: boolean;
}) => {
  logger.info("Email sent", {
    event: "EMAIL_SENT",
    ...data,
  });
};

export const logEmailFailed = (data: {
  to: string | string[];
  subject: string;
  error: string;
  templateName?: string;
}) => {
  logger.error("Email failed", {
    event: "EMAIL_FAILED",
    ...data,
  });
};

export const logHttpRequest = (data: {
  method: string;
  url: string;
  ip?: string;
  userAgent?: string;
  statusCode?: number;
  responseTime?: number;
}) => {
  logger.info("HTTP Request", {
    event: "HTTP_REQUEST",
    ...data,
  });
};

export const logError = (error: Error, context?: string) => {
  logger.error("Application Error", {
    event: "ERROR",
    message: error.message,
    stack: error.stack,
    context,
  });
};

export default logger;
