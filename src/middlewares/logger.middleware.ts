import { Request, Response, NextFunction } from "express";
import { logHttpRequest } from "../utils/logger";

export const requestLogger = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const startTime = Date.now();

  // Log setelah response selesai
  res.on("finish", () => {
    const responseTime = Date.now() - startTime;

    logHttpRequest({
      method: req.method,
      url: req.originalUrl || req.url,
      ip: req.ip || req.socket.remoteAddress,
      userAgent: req.get("user-agent"),
      statusCode: res.statusCode,
      responseTime,
    });
  });

  next();
};
