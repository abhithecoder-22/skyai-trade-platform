import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { errorHandler } from "./middleware/error-handler";
import { createV1Router } from "./core/router";

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: process.env.APP_URL || "http://localhost:3000" }));
  app.use(
    rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 100,
      message: { error: { code: "RATE_LIMITED", message: "Too many requests" } },
    })
  );

  app.use("/api/v1/payments/webhook", express.raw({ type: "application/json" }));
  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.json({ status: "ok", service: "skyai-api", version: "0.1.0" });
  });

  app.get("/", (_req, res) => {
    res.json({
      service: "skyai-api",
      message: "This is the API server. Use the web app at http://localhost:3000",
      endpoints: {
        health: "/health",
        api: "/api/v1",
      },
    });
  });

  app.use("/api/v1", createV1Router());
  app.use(errorHandler);

  return app;
}
