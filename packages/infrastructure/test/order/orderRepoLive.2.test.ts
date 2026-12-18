import { describe, expect, it } from 'vitest';
import { OrderId, OrderRepo } from '@neptune/domain';
import { Effect, Layer, Schema, pipe } from 'effect';
import { postgresOrderRepoLive } from '../../src/order/orderRepoLive';
import { databaseFailing } from '../../src/database/databaseConnectionFailure';
import { catchTag, succeed, map } from 'effect/Effect';

const orderRepoLive = Layer.provide(postgresOrderRepoLive, databaseFailing);

const testProgram = (input: unknown) =>
  Effect.gen(function* () {
    const orderRepo = yield* OrderRepo;

    const orderId: OrderId = Schema.decodeUnknownSync(OrderId)(input);
    const order = yield* orderRepo.findById(orderId);
    return order;
  }).pipe(Effect.provide(orderRepoLive));

describe('orderRepoLive with databaseFailing', () => {
  it('findById: OrderRepoError', async () => {
    await Effect.runPromise(
      pipe(
        testProgram('d2e662b6-f05b-45e4-ba45-2f1f48f6e1ab'),
        map(() => {
          throw new Error('missing OrderRepoError');
        }),
        catchTag('OrderRepoError', e => {
          expect(e._tag).toEqual('OrderRepoError');
          expect(e.message).toEqual('Connection refused');
          expect(e.cause).toBeInstanceOf(Error);
          expect((e.cause as Error).message).toEqual('Connection refused');
          return succeed('done');
        }),
      ),
    );
  });
});
