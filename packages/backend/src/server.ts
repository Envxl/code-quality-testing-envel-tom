import bodyParser from 'body-parser';
import cors from 'cors';
import crypto from 'node:crypto';
import express, { type NextFunction, type Request, type Response } from 'express';
import database from './db/database';
import { validateEnvironment } from './config/environment';
import productRoutes from './routes/productRoutes';
import userRoutes from './routes/userRoutes';
import logger from './utils/logger';

const app = express();

app.use(
  cors({
    allowedHeaders: ['Content-Type', 'Authorization'],
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    origin: '*'
  })
);

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.use((request: Request, response: Response, next: NextFunction): void => {
  const requestId = crypto.randomUUID();
  const startedAt = performance.now();
  response.setHeader('X-Request-Id', requestId);
  logger.info('Request started', { requestId, method: request.method, path: request.path });
  response.on('finish', () => {
    logger.info('Request completed', {
      durationMs: Math.round(performance.now() - startedAt),
      method: request.method,
      path: request.path,
      requestId,
      statusCode: response.statusCode
    });
  });
  next();
});

// Routes setup
app.use('/api/auth', userRoutes);
app.use('/api', productRoutes);

app.use((error: Error, _request: Request, res: Response, next: NextFunction): void => {
  void next;
  logger.error('Unhandled request error', { error });
  res.status(500).send('Something broke!');
});

app.use((_request: Request, res: Response): void => {
  res.status(404).json({ error: 'Not found' });
});

process.on('uncaughtException', (error) => {
  logger.error('Uncaught exception', { error });
  process.exit(1);
});

process.on('unhandledRejection', (error) => {
  logger.error('Unhandled promise rejection', { error });
  process.exit(1);
});

// Start server only after the database is connected
const startServer = async () => {
  try {
    const config = validateEnvironment();
    await database.connect();

    const server = app.listen(config.port, () => {
      logger.info('Server is running', { port: config.port });
    });

    server.on('error', (error: Error) => {
      logger.error('Server error', { error });
      process.exit(1);
    });

    process.on('SIGTERM', () => {
      logger.info('SIGTERM signal received');
      server.close(() => {
        database
          .closeConnection()
          .then(() => process.exit(0))
          .catch(() => process.exit(1));
      });
    });
  } catch (error) {
    logger.error('Failed to start server', { error });
    process.exit(1);
  }
};

void startServer();

export default app;
