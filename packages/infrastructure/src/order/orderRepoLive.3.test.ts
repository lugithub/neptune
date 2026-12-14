import { describe, expect, it } from 'vitest';
import { createOrder, OrderRepo, OrderItem } from '@neptune/domain';
import { Effect, Layer, Schema } from 'effect';
import { orderRepoLive } from './orderRepoLive';
import { orderIdGeneratorLive } from './orderIdGeneratorLive';

const insertAddItemsFind = (input: unknown) =>
  Effect.gen(function* () {
    const orderRepo = yield* OrderRepo;
    const order = yield* createOrder(input);
    yield* orderRepo.insert(order);

    yield* orderRepo.addItems(
      order.id,
      [
        Schema.decodeUnknownSync(OrderItem)({
          id: 'order item 4',
          orderId: order.id,
          productId: 'product 1',
          quantity: 1,
          unitPrice: 0.99,
        }),
        Schema.decodeUnknownSync(OrderItem)({
          id: 'order item 5',
          orderId: order.id,
          productId: 'product 2',
          quantity: 1,
          unitPrice: 0.99,
        }),
      ],
      35,
    );

    const data = yield* orderRepo.findById(order.id);
    return data;
  }).pipe(Effect.provide(Layer.merge(orderIdGeneratorLive, orderRepoLive)));

describe('orderRepoLive', () => {
  it('addItems', async () => {
    const order = await Effect.runPromise(
      insertAddItemsFind({
        customerId: 'customer-456',
        amount: 20,
        currency: 'USD',
      }),
    );

    expect(order.amount).toBe(35);
    expect(order.items.length).toBe(2);
    expect(order.items[0].productId).toBe('product 1');
    expect(order.items[1].productId).toBe('product 2');
  });
});
