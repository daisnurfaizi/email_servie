import swaggerJsdoc from "swagger-jsdoc";
import config from "./config";

// Always read from source files for JSDoc comments
// Source files are copied to Docker image for this purpose
const options: swaggerJsdoc.Options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Email Service API",
      version: "2.0.0",
      description: `
API service untuk mengirim email dengan dukungan:
- Queue system (non-blocking async)
- Attachment support
- Template email dengan Handlebars
- Custom HTML email
- Job tracking dan monitoring
- Auto-retry mechanism
      `,
      contact: {
        name: "API Support",
        email: "support@yourdomain.com",
      },
      license: {
        name: "ISC",
        url: "https://opensource.org/licenses/ISC",
      },
    },
    servers: [
      {
        url: config.hostUrl,
        description: "Development server (Local)",
      },
      ...(config.hostUrlStaging
        ? [
            {
              url: config.hostUrlStaging,
              description: "Staging server",
            },
          ]
        : []),
      ...(config.hostUrlProduction
        ? [
            {
              url: config.hostUrlProduction,
              description: "Production server",
            },
          ]
        : []),
    ],
    tags: [
      {
        name: "Email",
        description: "Email sending endpoints",
      },
      {
        name: "Queue",
        description: "Queue management endpoints",
      },
      {
        name: "Health",
        description: "Service health check",
      },
    ],
    components: {
      schemas: {
        EmailRequest: {
          type: "object",
          required: ["to", "subject", "websiteName"],
          properties: {
            to: {
              oneOf: [
                { type: "string", format: "email" },
                { type: "array", items: { type: "string", format: "email" } },
              ],
              description: "Recipient email address(es)",
              example: "user@example.com",
            },
            subject: {
              type: "string",
              description: "Email subject",
              example: "Welcome to Our Platform",
            },
            websiteName: {
              type: "string",
              description:
                "Website or application name (required for monitoring)",
              example: "MyWebsite",
            },
            from: {
              type: "string",
              format: "email",
              description:
                "Custom FROM email address (optional, uses default if not provided)",
              example: "custom@yourdomain.com",
            },
            fromName: {
              type: "string",
              description:
                "Custom FROM display name (optional, uses default if not provided)",
              example: "Custom Sender Name",
            },
            text: {
              type: "string",
              description: "Plain text email body",
              example: "This is a plain text email",
            },
            cc: {
              oneOf: [
                { type: "string", format: "email" },
                { type: "array", items: { type: "string", format: "email" } },
              ],
              description: "CC email address(es)",
            },
            bcc: {
              oneOf: [
                { type: "string", format: "email" },
                { type: "array", items: { type: "string", format: "email" } },
              ],
              description: "BCC email address(es)",
            },
            replyTo: {
              type: "string",
              format: "email",
              description: "Reply-to email address",
            },
            templateName: {
              type: "string",
              description: "Template file name (without .hbs extension)",
              example: "welcome",
            },
            templateData: {
              type: "object",
              description: "Data to populate template variables",
              example: {
                name: "John Doe",
                title: "Welcome!",
                message: "Thank you for joining us!",
              },
            },
            customHtml: {
              type: "string",
              description: "Custom HTML content with Handlebars syntax",
              example: "<h1>Hello {{name}}</h1><p>Welcome to {{appName}}!</p>",
            },
            attachments: {
              type: "array",
              description: "Email attachments (base64 encoded)",
              items: {
                type: "object",
                required: ["filename", "content"],
                properties: {
                  filename: {
                    type: "string",
                    description: "Attachment filename",
                    example: "document.pdf",
                  },
                  content: {
                    type: "string",
                    description: "Base64 encoded file content",
                    example: "JVBERi0xLjQKJeLjz9MKMy...",
                  },
                  contentType: {
                    type: "string",
                    description: "MIME type of the file",
                    example: "application/pdf",
                  },
                },
              },
            },
          },
        },
        EmailSyncResponse: {
          type: "object",
          properties: {
            success: {
              type: "boolean",
              example: true,
            },
            messageId: {
              type: "string",
              example: "<abc123@smtp.gmail.com>",
            },
            message: {
              type: "string",
              example: "Email sent successfully",
            },
          },
        },
        EmailAsyncResponse: {
          type: "object",
          properties: {
            success: {
              type: "boolean",
              example: true,
            },
            message: {
              type: "string",
              example: "Email queued for sending",
            },
            jobId: {
              type: "string",
              example: "123456",
            },
            status: {
              type: "string",
              example: "queued",
            },
          },
        },
        JobStatus: {
          type: "object",
          properties: {
            success: {
              type: "boolean",
              example: true,
            },
            job: {
              type: "object",
              properties: {
                id: {
                  type: "string",
                  example: "123456",
                },
                status: {
                  type: "string",
                  enum: ["waiting", "active", "completed", "failed", "delayed"],
                  example: "completed",
                },
                progress: {
                  type: "number",
                  example: 100,
                },
                data: {
                  type: "object",
                  properties: {
                    to: {
                      type: "string",
                      example: "user@example.com",
                    },
                    subject: {
                      type: "string",
                      example: "Welcome Email",
                    },
                  },
                },
                result: {
                  type: "object",
                  properties: {
                    success: {
                      type: "boolean",
                      example: true,
                    },
                    messageId: {
                      type: "string",
                      example: "<abc123@smtp.gmail.com>",
                    },
                    timestamp: {
                      type: "string",
                      format: "date-time",
                    },
                  },
                },
                attemptsMade: {
                  type: "number",
                  example: 1,
                },
                createdAt: {
                  type: "string",
                  format: "date-time",
                },
                processedAt: {
                  type: "string",
                  format: "date-time",
                },
                finishedAt: {
                  type: "string",
                  format: "date-time",
                },
              },
            },
          },
        },
        QueueStats: {
          type: "object",
          properties: {
            success: {
              type: "boolean",
              example: true,
            },
            stats: {
              type: "object",
              properties: {
                waiting: {
                  type: "number",
                  example: 5,
                },
                active: {
                  type: "number",
                  example: 2,
                },
                completed: {
                  type: "number",
                  example: 150,
                },
                failed: {
                  type: "number",
                  example: 3,
                },
                delayed: {
                  type: "number",
                  example: 1,
                },
                total: {
                  type: "number",
                  example: 161,
                },
              },
            },
          },
        },
        HealthCheck: {
          type: "object",
          properties: {
            success: {
              type: "boolean",
              example: true,
            },
            message: {
              type: "string",
              example: "Email service is healthy",
            },
            smtp: {
              type: "object",
              properties: {
                host: {
                  type: "string",
                  example: "smtp.gmail.com",
                },
                port: {
                  type: "string",
                  example: "587",
                },
                connected: {
                  type: "boolean",
                  example: true,
                },
              },
            },
          },
        },
        Error: {
          type: "object",
          properties: {
            success: {
              type: "boolean",
              example: false,
            },
            message: {
              type: "string",
              example: "Error message",
            },
            error: {
              type: "string",
              example: "Detailed error information",
            },
          },
        },
      },
    },
  },
  apis: ["./src/routes/*.ts", "./src/controllers/*.ts"],
};

export const swaggerSpec = swaggerJsdoc(options);
