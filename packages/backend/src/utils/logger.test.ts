import logger from './logger';

describe('logger', () => {
  let logSpy: jest.SpyInstance;
  let warnSpy: jest.SpyInstance;
  let errorSpy: jest.SpyInstance;

  beforeEach(() => {
    logSpy = jest.spyOn(console, 'log').mockImplementation(() => {});
    warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
    errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    logSpy.mockRestore();
    warnSpy.mockRestore();
    errorSpy.mockRestore();
    delete process.env.LOG_LEVEL;
    jest.resetModules();
  });

  test('writes info, warning and error entries while redacting sensitive data', () => {
    logger.info('Application started');
    logger.warn('Application warning', { authorization: 'Bearer secret' });
    logger.error('Application failure', {
      error: new Error('failure'),
      nested: { password: 'secret', values: [1, { apiKey: 'secret' }] }
    });
    logger.debug('Hidden debug entry');

    expect(logSpy).toHaveBeenCalledTimes(1);
    expect(warnSpy).toHaveBeenCalledTimes(1);
    expect(errorSpy).toHaveBeenCalledTimes(1);
    expect(warnSpy.mock.calls[0][0]).toContain('[REDACTED]');
    expect(errorSpy.mock.calls[0][0]).toContain('failure');
  });

  test('writes debug entries when debug logging is enabled', () => {
    process.env.LOG_LEVEL = 'debug';
    jest.resetModules();
    const debugLogger = require('./logger').default;

    debugLogger.debug('Debug entry', { deep: { value: true } });

    expect(logSpy).toHaveBeenCalledTimes(1);
  });

  test('falls back to info for an unknown log level', () => {
    process.env.LOG_LEVEL = 'unknown';
    jest.resetModules();
    const fallbackLogger = require('./logger').default;

    fallbackLogger.debug('Hidden debug entry');
    fallbackLogger.info('Visible info entry');

    expect(logSpy).toHaveBeenCalledTimes(1);
  });
});
