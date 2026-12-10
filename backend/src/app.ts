import cors from "cors";
import express from "express";
import helmet from "helmet";
import pinoHttp from "pino-http";
import { prisma } from "./lib/prisma.js";
import { catalogRouter } from "./routes/catalog.js";

const app = express();

app.disable("x-powered-by");
app.use(helmet());
app.use(
  cors({
    origin: process.env.CORS_ORIGIN?.split(",").map((value) => value.trim()) ?? false,
    credentials: true,
  }),
);
app.use(express.json({ limit: "1mb" }));
app.use(pinoHttp());

const apiPrefix = process.env.API_PREFIX ?? "/api/v1";

// Liveness: confirms that the Node.js process is responding.
app.get(`${apiPrefix}/health`, (_request, response) => {
  response.status(200).json({
    success: true,
    data: {
      status: "ok",
      service: "ata-battery-api",
      timestamp: new Date().toISOString(),
    },
  });
});

// Readiness: confirms that the API can reach PostgreSQL.
app.get(`${apiPrefix}/ready`, async (_request, response) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    response.status(200).json({
      success: true,
      data: {
        status: "ready",
        dependencies: { database: "connected" },
        timestamp: new Date().toISOString(),
      },
    });
  } catch {
    response.status(503).json({
      success: false,
      error: {
        code: "SERVICE_NOT_READY",
        message: "سرویس هنوز به پایگاه داده متصل نیست.",
      },
      data: {
        status: "not_ready",
        dependencies: { database: "unavailable" },
      },
    });
  }
});

app.use(`${apiPrefix}/catalog`, catalogRouter);

app.use((_request, response) => {
  response.status(404).json({
    success: false,
    error: {
      code: "NOT_FOUND",
      message: "مسیر درخواستی پیدا نشد.",
    },
  });
});

export { app };
