export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

const levels: Record<LogLevel, number> = { debug: 10, info: 20, warn: 30, error: 40 };
const configuredLevel = (process.env.LOG_LEVEL || 'info').toLowerCase() as LogLevel;
const minimumLevel = levels[configuredLevel] ? configuredLevel : 'info';
const sensitiveKeys = /password|token|authorization|cookie|secret|api[-_]?key/i;

const sanitize = (value: unknown, depth = 0): unknown => {
  if (depth > 4) return '[MaxDepth]';
  if (value instanceof Error) return { message: value.message, name: value.name, stack: value.stack };
  if (Array.isArray(value)) return value.map((item) => sanitize(item, depth + 1));
  if (typeof value !== 'object' || value === null) return value;

  return Object.fromEntries(
    Object.entries(value).map(([key, item]) => [
      key,
      sensitiveKeys.test(key) ? '[REDACTED]' : sanitize(item, depth + 1)
    ])
  );
};

const write = (level: LogLevel, message: string, context?: Record<string, unknown>): void => {
  if (levels[level] < levels[minimumLevel]) return;
  const entry = {
    timestamp: new Date().toISOString(),
    level,
    service: 'backend',
    message,
    ...(context ? { context: sanitize(context) } : {})
  };
  const output = JSON.stringify(entry);
  if (level === 'error') console.error(output);
  else if (level === 'warn') console.warn(output);
  else console.log(output);
};

const logger = {
  debug: (message: string, context?: Record<string, unknown>) => write('debug', message, context),
  info: (message: string, context?: Record<string, unknown>) => write('info', message, context),
  warn: (message: string, context?: Record<string, unknown>) => write('warn', message, context),
  error: (message: string, context?: Record<string, unknown>) => write('error', message, context)
};

export default logger;
