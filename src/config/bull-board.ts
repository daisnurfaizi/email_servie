import { createBullBoard } from "@bull-board/api";
import { BullAdapter } from "@bull-board/api/bullAdapter";
import { ExpressAdapter } from "@bull-board/express";
import emailQueue from "../queues/email.queue";
import config from "./config";
import { Request, Response, NextFunction } from "express";

// Basic Auth Middleware untuk Bull Board
export const bullBoardAuth = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Basic ")) {
    res.setHeader("WWW-Authenticate", 'Basic realm="Bull Board"');
    return res.status(401).json({ message: "Authentication required" });
  }

  const base64Credentials = authHeader.split(" ")[1];
  const credentials = Buffer.from(base64Credentials, "base64").toString(
    "utf-8"
  );
  const [username, password] = credentials.split(":");

  const validUsername = config.monitoring.username || "admin";
  const validPassword = config.monitoring.password;

  if (!validPassword) {
    return res
      .status(500)
      .json({ message: "Monitoring password not configured" });
  }

  if (username === validUsername && password === validPassword) {
    next();
  } else {
    res.setHeader("WWW-Authenticate", 'Basic realm="Bull Board"');
    res.status(401).json({ message: "Invalid credentials" });
  }
};

// Setup Bull Board UI
const serverAdapter = new ExpressAdapter();
serverAdapter.setBasePath("/admin/queues");

createBullBoard({
  queues: [new BullAdapter(emailQueue)],
  serverAdapter: serverAdapter,
});

export const bullBoardAdapter = serverAdapter;
