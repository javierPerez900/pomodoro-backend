import express from "express";
import cors from "cors";
import { env } from "./config/env.js";
import apiRoutes from "./routes/api.js";

export function createApp() {
  const app = express();

  const allowedOrigins = ["http://localhost:3000", env.frontendUrl].filter(
    Boolean,
  );

  app.use(cors({ origin: allowedOrigins }));
  app.use(express.json());
  app.use("/api", apiRoutes);

  return app;
}
