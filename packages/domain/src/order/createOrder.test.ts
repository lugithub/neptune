import { describe, expect, it } from 'vitest';
import { Effect, Exit } from 'effect';
import { createOrder, CreateOrderError } from './createOrder';
import type { Order } from './Order';
import { orderIdGeneratorTest } from './orderIdGeneratorTest';
import { exit, flatMap } from 'effect/Effect';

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
      amount: 1,
      currency: 'EUR',
    };
    const order = Effect.provide(createOrder(input), orderIdGeneratorTest).pipe(
      exit,
    );
    expect(invalid(order)).toEqual(true);
  });
});

const invalid = (
  input: Effect.Effect<Exit.Exit<Order, CreateOrderError>, never, never>,
) => Effect.runSync(input.pipe(flatMap(a => Effect.isFailure(a))));
