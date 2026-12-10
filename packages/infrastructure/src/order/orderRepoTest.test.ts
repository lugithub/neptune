import { orderRepoTest } from './orderRepoTest';
import { orderIdGeneratorTest } from './../../../domain/src/order/orderIdGeneratorTest';
import { createOrder, OrderId, OrderRepo } from '@neptune/domain';
import { Effect, Layer, pipe, Schema } from 'effect';
import { describe, expect, it, vi } from 'vitest';
import { catchTag, runSync, match } from 'effect/Effect';

describe('orderRepoTest', () => {
  it('insert and retrieve', () => {
    const test = Effect.provide(
      Effect.gen(function* () {
        const input: unknown = {
          customerId: 'customer-456',
          amount: 99.5,
          currency: 'USD',
        };

        const order = yield* createOrder(input);

        const repo = yield* OrderRepo;
        yield* repo.insert(order);
        const a = yield* repo.findById(order.id);
        return a;
      }),
      Layer.merge(orderIdGeneratorTest, orderRepoTest),
    );
    pipe(test, runSync, a =>
      expect(a).toEqual({
        amount: 99.5,
        currency: 'USD',
        customerId: 'customer-456',
        id: 'order-test-001',
        status: 'pending',
      }),
    );
  });

  it('retrieve not found', () => {
    const test = Effect.provide(
      pipe(
        Effect.gen(function* () {
          const repo = yield* OrderRepo;
          const orderId = Schema.decodeUnknownSync(OrderId)('1');
          const a = yield* repo.findById(orderId);
          return a;
        }),
        match({
          onFailure: e => expect(e._tag).toEqual('OrderNotFoundError'),
          onSuccess: () => {
            throw new Error('unexpected');
          },
        }),
      ),
      Layer.merge(orderIdGeneratorTest, orderRepoTest),
    );
    pipe(test, runSync);
  });

  it('insert and retrieve twice', () => {
    const layer = Layer.merge(orderIdGeneratorTest, orderRepoTest);
    const test = Effect.provide(
      Effect.gen(function* () {
        const input: unknown = {
          customerId: 'customer-456',
          amount: 99.5,
          currency: 'USD',
        };

        const order1 = yield* createOrder(input);
        const order2 = yield* createOrder(input);
        const repo = yield* OrderRepo;
        yield* repo.insert(order1);
        yield* repo.insert(order2);
        const a = yield* repo.findById(order1.id);
        const b = yield* repo.findById(order2.id);
        return [a, b];
      }),
      layer,
    );
    pipe(test, runSync, a =>
      expect(a).toEqual([
        {
          amount: 99.5,
          currency: 'USD',
          customerId: 'customer-456',
          id: 'order-test-002',
          status: 'pending',
        },
        {
          amount: 99.5,
          currency: 'USD',
          customerId: 'customer-456',
          id: 'order-test-003',
          status: 'pending',
        },
      ]),
    );
  });
});
