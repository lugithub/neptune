import { orderServiceLive } from './orderServiceLive';
import { OrderService } from './OrderService';
import { Effect, Schema } from 'effect';
import { describe, expect, it } from 'vitest';
import { OrderId, OrderItem } from '@neptune/domain';

describe('orderServiceLive', () => {
  describe('addItems', () => {
    it('adds two different products successfully', async () => {
      const orderId = 'a00f7dfe-12de-4925-b6e5-75cfbff20eb9';

      const order = await Effect.runPromise(
        prog(orderId, [
          {
            id: 'order item 1',
            orderId,
            productId: 'product 3',
            quantity: 1,
            unitPrice: 0.99,
          },
          {
            id: 'order item 2',
            orderId,
            productId: 'product 4',
            quantity: 1,
            unitPrice: 0.99,
          },
        ]),
      );

      expect(order.items.length).toBe(2);
    });
  });
});

const parseOrderId = (input: unknown) =>
  Schema.decodeUnknownEffect(OrderId)(input);

const parseOrderItems = (input: unknown) =>
  Schema.decodeUnknownEffect(Schema.Array(OrderItem))(input);

const prog = (orderIdInput: unknown, itemsInput: unknown) =>
  Effect.gen(function* () {
    const orderId = yield* parseOrderId(orderIdInput);

    const items = yield* parseOrderItems(itemsInput);

    const orderService = yield* OrderService;

    return yield* orderService.addItems(orderId, items);
  }).pipe(Effect.provide(orderServiceLive));
