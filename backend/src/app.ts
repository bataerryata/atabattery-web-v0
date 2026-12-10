import cors from "cors";
import express from "express";
import helmet from "helmet";
import pinoHttp from "pino-http";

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
