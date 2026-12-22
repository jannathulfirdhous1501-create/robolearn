
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import mongoose from 'mongoose';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { env, uploadRoot } from './config/env.js';
import { errorHandler, notFound } from './middleware/errors.js';

import authRoutes from './routes/auth.routes.js';
import componentRoutes from './routes/component.routes.js';
import practicalRoutes from './routes/practical.routes.js';
import uploadRoutes from './routes/upload.routes.js';
import projectRoutes from './routes/project.routes.js';
import autoConnectRoutes from './routes/autoconnect.routes.js';

import {
  studentRouter as quizRoutes,
  adminRouter as adminQuizRoutes,
} from './routes/quiz.routes.js';

import certificateRoutes from './routes/certificate.routes.js';
import feedbackRoutes from './routes/feedback.routes.js';
import dashboardRoutes from './routes/dashboard.routes.js';
import adminRoutes from './routes/admin.routes.js';

export function createApp() {
  const app = express();

  app.disable('x-powered-by');

  // Security headers and Content Security Policy
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'", 'https://cdn.jsdelivr.net'],
          styleSrc: [
            "'self'",
            "'unsafe-inline'",
            'https://cdn.jsdelivr.net',
            'https://fonts.googleapis.com',
          ],
          fontSrc: [
            "'self'",
            'data:',
            'https://cdn.jsdelivr.net',
            'https://fonts.gstatic.com',
          ],
          imgSrc: ["'self'", 'data:', 'blob:'],
          mediaSrc: ["'self'", 'blob:'],
          workerSrc: ["'self'", 'blob:'],
          connectSrc: ["'self'", 'https://cdn.jsdelivr.net'],
        },
      },
    }),
  );

  // CORS
  app.use(
    cors({
      origin: env.CLIENT_ORIGIN.split(','),
      credentials: false,
    }),
  );

  app.use(express.json({ limit: '2mb' }));

  if (env.NODE_ENV !== 'test') {
    app.use(morgan('dev'));
  }

  // Uploaded files are served inert
  app.use(
    '/uploads',
    express.static(uploadRoot, {
      setHeaders: (res) => {
        res.setHeader(
          'Content-Security-Policy',
          "default-src 'none'; style-src 'unsafe-inline'; sandbox",
        );

        res.setHeader('X-Content-Type-Options', 'nosniff');
      },
    }),
  );

  // Health check
  app.get('/api/health', (_req, res) => {
    const connected = mongoose.connection.readyState === 1;

    res.status(connected ? 200 : 503).json({
      status: connected ? 'ok' : 'degraded',
      database: connected ? 'connected' : 'disconnected',
    });
  });

  // Authentication
  app.use('/api/auth', authRoutes);

  // Components
  app.use('/api/components', componentRoutes);

  // Public projects
  app.use('/api/projects', projectRoutes);

  // Practical routes
  // Auto Connect must be registered before practicalRoutes.
  app.use('/api/practicals', autoConnectRoutes);
  app.use('/api/practicals', practicalRoutes);

  // Uploads
  app.use('/api/uploads', uploadRoutes);

  // Student quizzes
  app.use('/api/quizzes', quizRoutes);

  // Admin quizzes
  app.use('/api/admin/quizzes', adminQuizRoutes);

  // Certificates
  app.use('/api/certificates', certificateRoutes);

  // Feedback
  app.use('/api/feedback', feedbackRoutes);

  // Dashboard
  app.use('/api/dashboard', dashboardRoutes);

  // Admin
  app.use('/api/admin', adminRoutes);

  // Production: Serve the built React app from the same Render service.
  if (env.NODE_ENV === 'production') {
    const currentDir = path.dirname(fileURLToPath(import.meta.url));
    const dist = path.resolve(currentDir, '../../client/dist');

    app.use(express.static(dist));

    // React Router fallback for frontend routes.
    app.get(/^\/(?!api\/|uploads\/).*/, (_req, res) => {
      res.sendFile(path.join(dist, 'index.html'));
    });
  }

  // Error handling (keep these after all routes)
  app.use(notFound);
  app.use(errorHandler);

  return app;
}
