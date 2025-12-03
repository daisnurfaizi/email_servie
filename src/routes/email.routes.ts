import { Router } from "express";
import emailController from "../controllers/email.controller";
import {
  validateRequest,
  sendEmailSchema,
} from "../middlewares/validation.middleware";
import { upload, handleMulterError } from "../middlewares/upload.middleware";

const router = Router();

/**
 * @swagger
 * /api/email/send:
 *   post:
 *     summary: Send email synchronously
 *     description: Send email and wait for completion. Response time ~2-5 seconds. Use for testing or when immediate confirmation is needed.
 *     tags: [Email]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/EmailRequest'
 *           examples:
 *             textEmail:
 *               summary: Plain text email
 *               value:
 *                 to: "user@example.com"
 *                 subject: "Test Email"
 *                 websiteName: "MyWebsite"
 *                 text: "This is a plain text email"
 *             emailWithAttachment:
 *               summary: Email with base64 attachment
 *               value:
 *                 to: "user@example.com"
 *                 subject: "Document Attached"
 *                 websiteName: "MyWebsite"
 *                 text: "Please find the attached document"
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               to:
 *                 type: string
 *                 description: Recipient email address (for multiple recipients, use comma-separated or JSON array string)
 *               subject:
 *                 type: string
 *                 description: Email subject line
 *               text:
 *                 type: string
 *                 description: Plain text email body (optional if customHtml is provided)
 *               from:
 *                 type: string
 *                 description: Custom sender email address (optional)
 *               fromName:
 *                 type: string
 *                 description: Custom sender name (e.g., "Welcome Team")
 *               customHtml:
 *                 type: string
 *                 description: Custom HTML content with Handlebars template support (e.g., "<h1>Hello {{name}}</h1>")
 *               templateData:
 *                 type: string
 *                 description: JSON string of template variables (e.g., '{"name":"John","appName":"MyApp"}')
 *               templateName:
 *                 type: string
 *                 description: Predefined template name (alternative to customHtml)
 *               attachments:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *                 description: File attachments to include
 *     responses:
 *       200:
 *         description: Email sent successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EmailSyncResponse'
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post(
  "/send",
  upload.array("attachments", 10), // Max 10 files
  handleMulterError,
  validateRequest(sendEmailSchema),
  emailController.sendEmail
);

/**
 * @swagger
 * /api/email/send-async:
 *   post:
 *     summary: Send email asynchronously (Recommended)
 *     description: Queue email for background processing. Returns immediately with jobId. Response time < 100ms. Recommended for production use.
 *     tags: [Email]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/EmailRequest'
 *           examples:
 *             textEmail:
 *               summary: Plain text email
 *               value:
 *                 to: "user@example.com"
 *                 subject: "Welcome!"
 *                 websiteName: "MyWebsite"
 *                 text: "Hello from our service"
 *             asyncWithAttachment:
 *               summary: Email with base64 attachment
 *               value:
 *                 to: "user@example.com"
 *                 subject: "Document Attached"
 *                 websiteName: "MyWebsite"
 *                 text: "Please find attached document"
 *                 attachments:
 *                   - filename: "document.pdf"
 *                     content: "JVBERi0xLjQKJeLjz9MK..."
 *                     contentType: "application/pdf"
 *             customSenderTemplate:
 *               summary: Custom sender with HTML template
 *               value:
 *                 to: "user@example.com"
 *                 subject: "Welcome!"
 *                 websiteName: "MyWebsite"
 *                 from: "noreply@mycompany.com"
 *                 fromName: "My Company"
 *                 customHtml: "<h1>Hello {{name}}</h1>"
 *                 templateData:
 *                   name: "John"
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               to:
 *                 type: string
 *                 description: Recipient email address (for multiple recipients, use comma-separated or JSON array string)
 *               subject:
 *                 type: string
 *                 description: Email subject line
 *               text:
 *                 type: string
 *                 description: Plain text email body (optional if customHtml is provided)
 *               from:
 *                 type: string
 *                 description: Custom sender email address (optional)
 *               fromName:
 *                 type: string
 *                 description: Custom sender name (e.g., "Welcome Team")
 *               customHtml:
 *                 type: string
 *                 description: Custom HTML content with Handlebars template support (e.g., "<h1>Hello {{name}}</h1>")
 *               templateData:
 *                 type: string
 *                 description: JSON string of template variables (e.g., '{"name":"John","appName":"MyApp"}')
 *               templateName:
 *                 type: string
 *                 description: Predefined template name (alternative to customHtml)
 *               attachments:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *                 description: File attachments to include
 *     responses:
 *       202:
 *         description: Email queued successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EmailAsyncResponse'
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Failed to queue email
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post(
  "/send-async",
  upload.array("attachments", 10), // Max 10 files
  handleMulterError,
  validateRequest(sendEmailSchema),
  emailController.sendEmailAsync
);

/**
 * @swagger
 * /api/email/job/{jobId}:
 *   get:
 *     summary: Get job status
 *     description: Check the status of an email job by jobId. Use for polling after async email submission.
 *     tags: [Queue]
 *     parameters:
 *       - in: path
 *         name: jobId
 *         required: true
 *         schema:
 *           type: string
 *         description: Job ID returned from send-async endpoint
 *         example: "123456"
 *     responses:
 *       200:
 *         description: Job status retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/JobStatus'
 *       404:
 *         description: Job not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get("/job/:jobId", emailController.getJobStatus);

/**
 * @swagger
 * /api/email/job/{jobId}/retry:
 *   post:
 *     summary: Retry failed job
 *     description: Manually retry a failed email job. Useful when job failed after all automatic retry attempts.
 *     tags: [Queue]
 *     parameters:
 *       - in: path
 *         name: jobId
 *         required: true
 *         schema:
 *           type: string
 *         description: Job ID to retry
 *         example: "123456"
 *     responses:
 *       200:
 *         description: Job queued for retry
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Job queued for retry"
 *                 jobId:
 *                   type: string
 *                   example: "123456"
 *       404:
 *         description: Job not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post("/job/:jobId/retry", emailController.retryJob);

/**
 * @swagger
 * /api/email/queue/stats:
 *   get:
 *     summary: Get queue statistics
 *     description: Get current queue statistics including waiting, active, completed, and failed jobs count.
 *     tags: [Queue]
 *     responses:
 *       200:
 *         description: Queue statistics retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/QueueStats'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get("/queue/stats", emailController.getQueueStats);

/**
 * @swagger
 * /api/email/queue/metrics:
 *   get:
 *     summary: Get detailed queue metrics
 *     description: Get detailed queue metrics including job counts, completion rates, and performance statistics.
 *     tags: [Queue]
 *     responses:
 *       200:
 *         description: Queue metrics retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 metrics:
 *                   type: object
 *                   properties:
 *                     jobs:
 *                       type: object
 *                       properties:
 *                         waiting:
 *                           type: number
 *                         active:
 *                           type: number
 *                         completed:
 *                           type: number
 *                         failed:
 *                           type: number
 *                         delayed:
 *                           type: number
 *                         paused:
 *                           type: number
 *                     performance:
 *                       type: object
 *                       properties:
 *                         completedRate:
 *                           type: number
 *                         failureRate:
 *                           type: number
 *                     timestamp:
 *                       type: string
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get("/queue/metrics", emailController.getQueueMetrics);

/**
 * @swagger
 * /api/email/health:
 *   get:
 *     summary: Health check
 *     description: Check if email service and SMTP connection are healthy
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: Service is healthy
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/HealthCheck'
 *       503:
 *         description: Service is unhealthy
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get("/health", emailController.healthCheck);

export default router;
