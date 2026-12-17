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

    it('rejects a duplicate product', async () => {
      const orderId = 'a00f7dfe-12de-4925-b6e5-75cfbff20eb9';

      const order = await Effect.runPromise(
        prog(orderId, [
          {
            id: 'order item 3',
            orderId,
            productId: 'product 3',
            quantity: 1,
            unitPrice: 0.99,
          },
        ]).pipe(
          Effect.flatMap(a =>
            Effect.fail(
              new Error('expect DuplicateOrderItemError', { cause: a }),
            ),
          ),
          Effect.catchTag('DuplicateOrderItemError', e =>
            Effect.succeed(e.message),
          ),
        ),
      );

      expect(order).toBe(
        'An item with this product already exists in the order',
      );
    });

    it('rejects a duplicate product in the same batch', async () => {
      const orderId = 'a00f7dfe-12de-4925-b6e5-75cfbff20eb9';

      const order = await Effect.runPromise(
        prog(orderId, [
          {
            id: 'order item 3',
            orderId,
            productId: 'product 1',
            quantity: 1,
            unitPrice: 0.99,
          },
          {
            id: 'order item 4',
            orderId,
            productId: 'product 1',
            quantity: 1,
            unitPrice: 0.99,
          },
        ]).pipe(
          Effect.flatMap(a =>
            Effect.fail(
              new Error('expect DuplicateOrderItemError', { cause: a }),
            ),
          ),
          Effect.catchTag('DuplicateOrderItemError', e =>
            Effect.succeed(e.message),
          ),
        ),
      );

      expect(order).toBe(
        'An item with this product already exists in the order',
      );
    });

    it('rejects adding a product that already exists in the order', async () => {
      const orderId = 'a00f7dfe-12de-4925-b6e5-75cfbff20eb9';

      await Effect.runPromise(
        prog(orderId, [
          {
            id: 'order item 3',
            orderId,
            productId: 'product 1',
            quantity: 1,
            unitPrice: 0.99,
          },
        ]),
      );

      const order = await Effect.runPromise(
        prog(orderId, [
          {
            id: 'order item 3',
            orderId,
            productId: 'product 1',
            quantity: 1,
            unitPrice: 0.99,
          },
        ]).pipe(
          Effect.flatMap(a =>
            Effect.fail(
              new Error('expect DuplicateOrderItemError', { cause: a }),
            ),
          ),
          Effect.catchTag('DuplicateOrderItemError', e =>
            Effect.succeed(e.message),
          ),
        ),
      );

      expect(order).toBe(
        'An item with this product already exists in the order',
      );
    });

    it('rejects empty orderItems', async () => {
      const orderId = 'a00f7dfe-12de-4925-b6e5-75cfbff20eb9';

      const order = await Effect.runPromise(
        prog(orderId, []).pipe(
          Effect.flatMap(a =>
            Effect.fail(new Error('expect EmptyOrderItemsError', { cause: a })),
          ),
          Effect.catchTag('EmptyOrderItemsError', e =>
            Effect.succeed(e.message),
          ),
        ),
      );

      expect(order).toBe('empty order items');
    });

    it('rejects items with mismatched orderId', async () => {
      const orderId = 'a00f7dfe-12de-4925-b6e5-75cfbff20eb9';

      const order = await Effect.runPromise(
        prog(orderId, [
          {
            id: 'order item 3',
            orderId,
            productId: 'product 1',
            quantity: 1,
            unitPrice: 0.99,
          },
          {
            id: 'order item 4',
            orderId: orderId + '1',
            productId: 'product 2',
            quantity: 1,
            unitPrice: 0.99,
          },
        ]).pipe(
          Effect.flatMap(a =>
            Effect.fail(
              new Error('expect OrderItemOrderMismatchError', { cause: a }),
            ),
          ),
          Effect.catchTag('OrderItemOrderMismatchError', e =>
            Effect.succeed(e.message),
          ),
        ),
      );

      expect(order).toBe('Order item orderId does not match the target order');
    });

    it('rejects concurrent addItems with same productId', async () => {
      const orderId = 'a00f7dfe-12de-4925-b6e5-75cfbff20eb9';
      const a = await Effect.runPromise(
        Effect.all(
          [
            prog(orderId, [
              {
                id: 'order item 4',
                orderId,
                productId: 'product 2',
                quantity: 1,
                unitPrice: 0.99,
              },
            ]),
            prog(orderId, [
              {
                id: 'order item 5',
                orderId,
                productId: 'product 2',
                quantity: 1,
                unitPrice: 0.99,
              },
            ]),
          ],
          { concurrency: 'unbounded' },
        ).pipe(
          Effect.flatMap(a =>
            Effect.fail(
              new Error('expect DuplicateOrderItemError', { cause: a }),
            ),
          ),
          Effect.catchTag('DuplicateOrderItemError', e =>
            Effect.succeed(e.message),
          ),
        ),
      );

      expect(a).toBe('An item with this product already exists in the order');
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
