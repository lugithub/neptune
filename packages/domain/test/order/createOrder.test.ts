import { describe, expect, it, vi } from 'vitest';
import { Effect, Exit } from 'effect';
import {
  createOrder,
  CreateOrderError,
  OrderAmountTooLowError,
} from '../../src/order/createOrder';
import type { Order } from '../../src/order/Order';
import {
  orderIdGeneratorTest,
  orderIdGeneratorTest2,
} from '../../src/order/orderIdGeneratorTest';
import { catchTag, exit, flatMap, succeed } from 'effect/Effect';

describe('createOrder', () => {
  it('valid', () => {
    const input: unknown = {
      customerId: 'customer-456',
      amount: 99.5,
      currency: 'USD',
    };

    const order = Effect.runSync(
      Effect.provide(createOrder(input), orderIdGeneratorTest),
    );

    expect(order.customerId).toBe('customer-456');
    expect(order.amount).toBe(99.5);
    expect(order.currency).toBe('USD');
    expect(order.status).toBe('pending');
    expect(order.id).toBe('order-test-001');
  });

  it('invalid: amount negative', () => {
    const input: unknown = {
      customerId: 'customer-456',
      amount: -99.5,
      currency: 'USD',
    };

    const order = Effect.provide(createOrder(input), orderIdGeneratorTest).pipe(
      exit,
    );
    expect(invalid(order)).toEqual(true);
  });

  it('invalid: currency EUR', () => {
    const input: unknown = {
      customerId: 'customer-456',
      amount: 100,
      currency: 'EUR',
    };
    const order = Effect.provide(createOrder(input), orderIdGeneratorTest).pipe(
      exit,
    );
    expect(invalid(order)).toEqual(true);
  });

  it.only('invalid: amount low', () => {
    const input: unknown = {
      customerId: 'customer-456',
      amount: 9.99,
      currency: 'USD',
    };

    const spy = vi.fn();
    const order = Effect.provide(
      createOrder(input),
      orderIdGeneratorTest2(spy),
    ).pipe(catchTag('OrderAmountTooLowError', succeed));

    expect(Effect.runSync(order)).toBeInstanceOf(OrderAmountTooLowError);
    expect(spy).not.toHaveBeenCalled();
  });
});

const invalid = (
  input: Effect.Effect<
    Exit.Exit<Order, CreateOrderError | OrderAmountTooLowError>,
    never,
    never
  >,
) => Exit.isFailure(Effect.runSync(input));
