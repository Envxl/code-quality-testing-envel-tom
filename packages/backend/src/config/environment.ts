export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

export interface EnvironmentConfig {
  logLevel: LogLevel;
  port: number;
}

const validLogLevels: readonly LogLevel[] = ['debug', 'info', 'warn', 'error'];

export class EnvironmentValidationError extends Error {
  constructor(errors: string[]) {
    super(`Invalid environment configuration: ${errors.join('; ')}`);
    this.name = 'EnvironmentValidationError';
  }
}

export const validateEnvironment = (environment: NodeJS.ProcessEnv = process.env): EnvironmentConfig => {
  const errors: string[] = [];
  const rawPort = environment.PORT ?? '3001';
  const rawLogLevel = environment.LOG_LEVEL ?? 'info';

  if (!/^[1-9]\d{0,4}$/.test(rawPort) || Number(rawPort) > 65_535) {
    errors.push('PORT must be an integer between 1 and 65535');
  }

  if (!validLogLevels.includes(rawLogLevel as LogLevel)) {
    errors.push(`LOG_LEVEL must be one of: ${validLogLevels.join(', ')}`);
  }

  if (errors.length > 0) throw new EnvironmentValidationError(errors);

  return { logLevel: rawLogLevel as LogLevel, port: Number(rawPort) };
};
