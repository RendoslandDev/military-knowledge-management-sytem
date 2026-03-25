import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env';
import {
  authRouter, documentRouter, userRouter,
  courseRouter, assessmentRouter, fieldReportRouter,
  notificationRouter, dashboardRouter,
} from './routes';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';

export function createApp() {
  const app = express();

  // ── Security ──────────────────────────────────────────────────────────────
  app.use(helmet());
  app.use(cors({
    origin:      env.corsOrigin,
    credentials: true,
    methods:     ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }));

  // ── Body parsing ──────────────────────────────────────────────────────────
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true }));

  // ── Logging ───────────────────────────────────────────────────────────────
  if (env.isDev) {
    app.use(morgan('dev'));
  } else {
    app.use(morgan('combined'));
  }

  // ── Health check ──────────────────────────────────────────────────────────
  app.get('/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'milkms-api',
      version: '1.0.0',
      timestamp: new Date().toISOString(),
      env: env.nodeEnv,
    });
  });

  // ── API routes ────────────────────────────────────────────────────────────
  const api = '/api/v1';
  app.use(`${api}/auth`,          authRouter);
  app.use(`${api}/documents`,     documentRouter);
  app.use(`${api}/users`,         userRouter);
  app.use(`${api}/courses`,       courseRouter);
  app.use(`${api}/assessments`,   assessmentRouter);
  app.use(`${api}/field-reports`, fieldReportRouter);
  app.use(`${api}/notifications`, notificationRouter);
  app.use(`${api}/dashboard`,     dashboardRouter);

  // ── Error handling ────────────────────────────────────────────────────────
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
