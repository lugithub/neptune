import { runPromise, provide, gen } from 'effect/Effect';
import { describe, expect, it } from 'vitest';
import { createOrder, OrderRepo, OrderItem, OrderId } from '@neptune/domain';
import { Effect, Layer, Schema, pipe } from 'effect';
import { orderRepoLive } from '../../src/order/orderRepoLive';
import { orderIdGeneratorLive } from '../../src/order/orderIdGeneratorLive';

describe('orderRepoLive', () => {
  it('concurrent addItems', async () => {
    const order = await runPromise(
      insert({
        customerId: 'customer-456',
        amount: 20,
        currency: 'USD',
      }),
    );

    await runPromise(addItemsConcurrently(order.id));

    const orderDb = await runPromise(findById(order.id));
    expect(orderDb.amount).toBe(45);
    expect(orderDb.items.length).toBe(2);
  });
});

const insert = (input: unknown) =>
  gen(function* () {
    const orderRepo = yield* OrderRepo;
    const order = yield* createOrder(input);
    yield* orderRepo.insert(order);
    return order;
  }).pipe(provide(Layer.merge(orderIdGeneratorLive, orderRepoLive)));

const findById = (orderId: OrderId) =>
  gen(function* () {
    const orderRepo = yield* OrderRepo;
    const data = yield* orderRepo.findById(orderId);
    return data;
  }).pipe(provide(orderRepoLive));

const addItemsConcurrently = (orderId: OrderId) =>
  gen(function* () {
    const orderRepo = yield* OrderRepo;

    yield* Effect.all(
      [
        orderRepo.addItems(orderId, [
          Schema.decodeUnknownSync(OrderItem)({
            id: 'order item 10',
            orderId,
            productId: 'product 1',
            quantity: 2,
            unitPrice: 5,
          }),
        ]),
        orderRepo.addItems(orderId, [
          Schema.decodeUnknownSync(OrderItem)({
            id: 'order item 11',
            orderId,
            productId: 'product 2',
            quantity: 3,
            unitPrice: 5,
          }),
        ]),
      ],
      { concurrency: 'unbounded' },
    );
  }).pipe(provide(orderRepoLive));
