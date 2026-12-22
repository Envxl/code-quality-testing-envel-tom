import type { Database } from 'sqlite3';
import * as sqlite3 from 'sqlite3';
import fs from 'node:fs';
import path from 'node:path';
import initDatabase from './migrations/init';
import logger from '../utils/logger';

let database: Database | null = null;
const sqlite = sqlite3.verbose();

const DB_PATH = path.join(__dirname, '..', 'database.sqlite');

const connect = async () => {
  if (database) {
    return database;
  }

  return new Promise<Database>((resolve, reject) => {
    try {
      if (fs.existsSync(DB_PATH)) {
        const stats = fs.statSync(DB_PATH);
        logger.debug('Database file found', { sizeBytes: stats.size });

        const files = fs.readdirSync(__dirname);
        logger.debug('Database directory inspected', { fileCount: files.length });
      }

      database = new sqlite.Database(DB_PATH, (error: Error | null) => {
        if (error) {
          logger.error('Error connecting to database', { error });
          reject(error);
          return;
        }

        logger.info('Connected to SQLite database');

        const connectedDatabase = database;
        if (!connectedDatabase) {
          reject(new Error('Database connection was not initialized'));
          return;
        }

        try {
          void initDatabase(connectedDatabase)
            .then(() => {
              logger.info('Database initialized');
              resolve(connectedDatabase);
            })
            .catch((initializationError: unknown) => {
              logger.error('Error initializing database', { error: initializationError });
              reject(
                initializationError instanceof Error ? initializationError : new Error(String(initializationError))
              );
            });
        } catch (error) {
          logger.error('Error initializing database', { error });
          reject(error instanceof Error ? error : new Error(String(error)));
        }
      });
    } catch (error) {
      logger.error('Failed to create database connection', { error });
      reject(error instanceof Error ? error : new Error(String(error)));
    }
  });
};

// Get database instance - throws error if not connected
const getDatabase = () => {
  if (!database) {
    throw new Error('Database not connected. Call connect() first.');
  }
  return database;
};

const closeConnection = (): Promise<void> => {
  return new Promise<void>((resolve, reject) => {
    if (!database) {
      resolve();
      return;
    }

    database.close((error: Error | null) => {
      if (error) {
        logger.error('Error closing database', { error });
        reject(error);
        return;
      }
      database = null;
      resolve();
    });
  });
};

const databaseApi = {
  closeConnection,
  connect,
  getDb: getDatabase
};

export default databaseApi;
module.exports = databaseApi;
