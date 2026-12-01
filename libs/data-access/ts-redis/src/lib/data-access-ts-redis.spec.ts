import { dataAccessTsRedis } from './data-access-ts-redis.js';

describe('dataAccessTsRedis', () => {
  it('should work', () => {
    expect(dataAccessTsRedis()).toEqual('data-access-ts-redis');
  })
})
