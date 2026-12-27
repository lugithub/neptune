import { describe, expect, it } from 'vitest';
import { Effect, Schema, Layer, ManagedRuntime } from 'effect';
import { OrderId, OrderItem, orderIdGeneratorTest3 } from '@neptune/domain';
import { orderRepoTest } from '@neptune/infrastructure';
import { OrderService, orderServiceLive } from '../../../src';

describe('orderServiceLive', () => {
  describe('createOrder', () => {
    it('create an order successfullyy', async () => {
      const order = await Effect.runPromise(
        createOrder(createOrderInput).pipe(Effect.provide(orderServiceLayer)),
      );

      expect(order).toMatchObject({
        id: '6bf7cfc4-1b36-4118-9b30-de1b5fd17f8b',
        customerId: 'customer-456',
        amount: 99.5,
        currency: 'USD',
        status: 'pending',
        items: [],
      });
    });

    it('reject an order with an invalid currency', async () => {
      const order = await Effect.runPromise(
        createOrder({ ...createOrderInput, currency: 'EUR' }).pipe(
          Effect.flatMap(a =>
            Effect.fail(new Error('expect CreateOrderError', { cause: a })),
          ),
          Effect.catchTag('CreateOrderError', () => Effect.succeed('done')),
          Effect.provide(orderServiceLayer),
        ),
      );

      expect(order).toBe('done');
    });
  });

  describe('addItems', () => {
    it('adds two different products successfully', async () => {
      const runtime = ManagedRuntime.make(orderServiceLayer);

      await runtime.runPromise(createOrder(createOrderInput));

      const orderId = '6bf7cfc4-1b36-4118-9b30-de1b5fd17f8b';

      const order = await runtime.runPromise(
        addItems(orderId, [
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

      await runtime.dispose();
      expect(order.items.length).toBe(2);
    });
  });
});

const createOrder = (input: unknown) =>
  Effect.gen(function* () {
    const orderService = yield* OrderService;
    return yield* orderService.createOrder(input);
  });

const addItems = (orderIdInput: unknown, itemsInput: unknown) =>
  Effect.gen(function* () {
    const orderId = yield* parseOrderId(orderIdInput);

    const items = yield* parseOrderItems(itemsInput);

    const orderService = yield* OrderService;

    return yield* orderService.addItems(orderId, items);
  });

const parseOrderId = Schema.decodeUnknownEffect(OrderId);

const parseOrderItems = Schema.decodeUnknownEffect(Schema.Array(OrderItem));

const orderServiceLayer = Layer.provide(
  orderServiceLive,
  Layer.merge(orderRepoTest, orderIdGeneratorTest3),
);

const createOrderInput = {
  customerId: 'customer-456',
  amount: 99.5,
  currency: 'USD',
};
