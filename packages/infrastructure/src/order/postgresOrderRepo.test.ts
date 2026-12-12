import { describe, expect, it } from 'vitest';
import { createOrder, OrderRepo } from '@neptune/domain';
import { Effect, Layer } from 'effect';
import { orderRepoLive } from './PostgresOrderRepo';
import { orderIdGeneratorLive } from './orderIdGeneratorLive';

export const testProgram = (input: unknown) =>
  Effect.gen(function* () {
    const orderRepo = yield* OrderRepo;
    const order = yield* createOrder(input);
    yield* orderRepo.insert(order);
    const data = yield* orderRepo.findById(order.id);
    return data;
  }).pipe(Effect.provide(Layer.merge(orderIdGeneratorLive, orderRepoLive)));

describe('testProgram', () => {
  it('insert and find', async () => {
    const order = await Effect.runPromise(
      testProgram({
        customerId: 'customer-456',
        amount: 99.5,
        currency: 'USD',
      }),
    );

    expect(order.customerId).toEqual('customer-456');
  });
});
