import { EnvironmentValidationError, validateEnvironment } from './environment';

describe('validateEnvironment', () => {
  test('uses safe defaults when optional variables are absent', () => {
    expect(validateEnvironment({})).toEqual({ logLevel: 'info', port: 3001 });
  });

  test('parses valid configuration', () => {
    expect(validateEnvironment({ LOG_LEVEL: 'debug', PORT: '8080' })).toEqual({
      logLevel: 'debug',
      port: 8080
    });
  });

  test.each([
    { LOG_LEVEL: 'trace' },
    { LOG_LEVEL: 'INFO' },
    { PORT: '0' },
    { PORT: '65536' },
    { PORT: 'not-a-number' }
  ])('rejects invalid configuration: %p', (environment) => {
    expect(() => validateEnvironment(environment)).toThrow(EnvironmentValidationError);
  });

  test('reports all invalid variables at once', () => {
    expect(() => validateEnvironment({ LOG_LEVEL: 'trace', PORT: 'invalid' })).toThrow(
      'PORT must be an integer between 1 and 65535; LOG_LEVEL must be one of: debug, info, warn, error'
    );
  });
});
