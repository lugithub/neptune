import { describe, expect, it } from 'vitest';
import { Order } from '../../src/order/Order';
import { Effect, Schema } from 'effect';

describe('Order schema', () => {
  it('valid order', () => {
    const input: unknown = {
      id: 'order-123',
      customerId: 'customer-456',
      amount: 99.5,
      currency: 'USD',
      status: 'pending',
      items: [],
    };

    const order = Schema.decodeUnknownSync(Order)(input);
    expect(order).toEqual(input);
  });

  it('invalid order amount negative', () => {
    const input: unknown = {
      id: 'order-123',
      customerId: 'customer-456',
      amount: -10,
      currency: 'USD',
      status: 'pending',
    };

    expect(isValid(input)).toEqual(false);
  });

  it('invalid order status refunded', () => {
    const input: unknown = {
      id: 'order-123',
      customerId: 'customer-456',
      amount: 10,
      currency: 'USD',
      status: 'refunded',
    };

    expect(isValid(input)).toEqual(false);
  });

  it('invalid order: currency EUR', () => {
    const input: unknown = {
      id: 'order-123',
      customerId: 'customer-456',
      amount: 10,
      currency: 'EUR',
      status: 'pending',
    };

    expect(isValid(input)).toEqual(false);
  });

  it('invalid order: customerId whitespace', () => {
    const input: unknown = {
      id: 'order-123',
      customerId: ' ',
      amount: 10,
      currency: 'USD',
      status: 'pending',
    };

    expect(isValid(input)).toEqual(false);
  });

  it('invalid order: missing customerId', () => {
    const input: unknown = {
      id: 'order-123',
      amount: 10,
      currency: 'USD',
      status: 'pending',
    };

    expect(isValid(input)).toBe(false);
  });
});

const isValid = (input: unknown): boolean =>
  Effect.runSync(
    Schema.decodeUnknownEffect(Order)(input).pipe(
      Effect.match({
        onFailure: () => false,
        onSuccess: () => true,
      }),
    ),
  );
