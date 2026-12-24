import { orderServiceLive } from '../../../src/order/orderServiceLive';
import { OrderService } from '../../../src/order/OrderService';
import { Effect, Schema, Layer, ManagedRuntime } from 'effect';
import { describe, expect, it } from 'vitest';
import { OrderId, OrderItem, orderIdGeneratorTest3 } from '@neptune/domain';
import { orderRepoTest } from '@neptune/infrastructure';

describe('orderServiceLive', () => {
  describe('createOrder', () => {
    it('create an order successfullyy', async () => {
      const input: unknown = {
        customerId: 'customer-456',
        amount: 99.5,
        currency: 'USD',
      };
      const order = await Effect.runPromise(createOrder(input));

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
      const input: unknown = {
        customerId: 'customer-456',
        amount: 99.5,
        currency: 'EUR',
      };
      const order = await Effect.runPromise(
        createOrder(input).pipe(
          Effect.flatMap(a =>
            Effect.fail(new Error('expect CreateOrderError', { cause: a })),
          ),
          Effect.catchTag('CreateOrderError', () => Effect.succeed('done')),
        ),
      );

      expect(order).toBe('done');
    });
  });

  describe('addItems', () => {
    it('adds two different products successfully', async () => {
      const runtime = ManagedRuntime.make(
        Layer.provide(
          orderServiceLive,
          Layer.merge(orderRepoTest, orderIdGeneratorTest3),
        ),
      );

      const input: unknown = {
        customerId: 'customer-456',
        amount: 99.5,
        currency: 'USD',
      };
      await runtime.runPromise(createOrder(input));

      const orderId = '6bf7cfc4-1b36-4118-9b30-de1b5fd17f8b';

      const order = await runtime.runPromise(
        prog(input, orderId, [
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

    const parseOrderId = (input: unknown) =>
      Schema.decodeUnknownEffect(OrderId)(input);

    const parseOrderItems = (input: unknown) =>
      Schema.decodeUnknownEffect(Schema.Array(OrderItem))(input);

    const prog = (input: unknown, orderIdInput: unknown, itemsInput: unknown) =>
      Effect.gen(function* () {
        const orderId = yield* parseOrderId(orderIdInput);

        const items = yield* parseOrderItems(itemsInput);

        const orderService = yield* OrderService;

        return yield* orderService.addItems(orderId, items);
      }).pipe(
        Effect.provide(Layer.provide(orderServiceLive, orderRepoTest)),
        Effect.provide(orderIdGeneratorTest3),
      );
  });
});

const createOrder = (input: unknown) =>
  Effect.gen(function* () {
    const orderService = yield* OrderService;
    return yield* orderService.createOrder(input);
  }).pipe(
    Effect.provide(orderServiceLive),
    Effect.provide(orderIdGeneratorTest3),
    Effect.provide(orderRepoTest),
  );
