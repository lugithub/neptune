import { describe, expect, it } from 'vitest';
import { Effect } from 'effect';
import { createOrder, CreateOrderError } from './createOrder';
import type { Order } from './Order';

describe('createOrder', () => {
  it('valid', () => {
    const input: unknown = {
      customerId: 'customer-456',
      amount: 99.5,
      currency: 'USD',
    };

    const order = Effect.runSync(createOrder(input));

    expect(order.customerId).toBe('customer-456');
    expect(order.amount).toBe(99.5);
    expect(order.currency).toBe('USD');
    expect(order.status).toBe('pending');
    expect(order.id).toBe('order-1');
  });

  it('invalid: amount negative', () => {
    const input: unknown = {
      customerId: 'customer-456',
      amount: -99.5,
      currency: 'USD',
    };

    const order = createOrder(input);
    expect(isValid(order)).toEqual(false);
  });

  it('invalid: currency EUR', () => {
    const input: unknown = {
      customerId: 'customer-456',
      amount: 1,
      currency: 'EUR',
    };
    const order = createOrder(input);
    expect(isValid(order)).toEqual(false);
  });
});

const isValid = (input: Effect.Effect<Order, CreateOrderError, never>) =>
  Effect.runSync(
    Effect.match({
      onFailure: () => false,
      onSuccess: () => true,
    })(input),
  );
