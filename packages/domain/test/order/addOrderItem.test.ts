import { Effect, pipe } from 'effect';
import { describe, expect, it, vi } from 'vitest';
import { addOrderItem } from '../../src/order/addOrderItem';
import { createOrder } from '../../src/order/createOrder';
import { createOrderItem } from '../../src/order/createOrderItem';
import { orderIdGeneratorTest } from '../../src/order/orderIdGeneratorTest';
import { catchTag, fail, flatMap, succeed } from 'effect/Effect';

describe('addOrderItem', () => {
  it('succeed', () => {
    const a = Effect.runSync(prog());
    expect(a.items.length).toEqual(1);
  });

  it('fails when productId is duplicated', () => {
    const p2 = pipe(
      Effect.gen(function* () {
        const order = yield* prog();

        const orderItem = yield* createOrderItem({
          id: 'oder 1',
          orderId: order.id,
          productId: 'product 1',
          quantity: 1,
          unitPrice: 0.99,
        });

        return yield* addOrderItem(order, orderItem);
      }),
      flatMap(() => fail('missing err')),
      catchTag('DuplicateOrderItemError', e =>
        succeed(
          expect(e.message).toEqual(
            'An item with this product already exists in the order',
          ),
        ),
      ),
    );

    pipe(p2, Effect.runSync);
  });
});

const prog = () =>
  Effect.provide(
    Effect.gen(function* () {
      const input: unknown = {
        customerId: 'customer-456',
        amount: 99.5,
        currency: 'USD',
      };
      const order = yield* createOrder(input);

      const orderItem = yield* createOrderItem({
        id: 'oder 1',
        orderId: order.id,
        productId: 'product 1',
        quantity: 1,
        unitPrice: 0.99,
      });
      return yield* addOrderItem(order, orderItem);
    }),

    orderIdGeneratorTest,
  );

// describe('', () => {
//   it('', () => {});
//   it('', () => {});
// });
