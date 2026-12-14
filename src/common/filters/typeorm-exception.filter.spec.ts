import { Logger } from '@nestjs/common';
import { ArgumentsHost, QueryFailedError } from 'typeorm';
import { TypeOrmExceptionFilter } from './typeorm-exception.filter';

describe('TypeOrmExceptionFilter', () => {
  it('returns a sanitized response and logs the database error code', () => {
    const json = jest.fn();
    const status = jest.fn().mockReturnValue({ json });
    const host = {
      switchToHttp: () => ({ getResponse: () => ({ status }) }),
    } as unknown as ArgumentsHost;
    const logger = jest.spyOn(Logger.prototype, 'error').mockImplementation();
    const error = {
      driverError: { code: '23505', detail: 'duplicate value with private data' },
      message: 'query text with private data',
      stack: 'query text with private data',
    } as QueryFailedError;

    new TypeOrmExceptionFilter().catch(error, host);

    expect(status).toHaveBeenCalledWith(409);
    expect(json).toHaveBeenCalledWith(expect.objectContaining({
      message: 'Duplicate record already exists',
    }));
    expect(JSON.stringify(json.mock.calls)).not.toContain('private data');
    expect(logger).toHaveBeenCalledWith('Database query failed with code 23505');
    logger.mockRestore();
  });
});