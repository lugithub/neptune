import { describe, expect, it } from 'vitest';
import { Order } from './Order';
import { Effect, Schema } from 'effect';
import { OrderId } from './OrderId';
// import type { OrderId } from './OrderId';

describe('Order schema', () => {
  it('valid order', () => {
    const input: unknown = {
      id: 'order-123',
      customerId: 'customer-456',
      amount: 99.5,
      currency: 'USD',
      status: 'pending',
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

    const result = Schema.decodeUnknownEffect(Order)(input).pipe(
      Effect.match({
        onFailure: error => ({
          valid: false,
          error,
        }),
        onSuccess: order => ({
          valid: true,
          order,
        }),
      }),
    );
    expect(Effect.runSync(result).valid).toEqual(false);
  });

  it('invalid order status refunded', () => {
    const input: unknown = {
      id: 'order-123',
      customerId: 'customer-456',
      amount: 10,
      currency: 'USD',
      status: 'refunded',
    };

    const result = Schema.decodeUnknownEffect(Order)(input).pipe(
      Effect.match({
        onFailure: error => ({
          valid: false,
          error,
        }),
        onSuccess: order => ({
          valid: true,
          order,
        }),
      }),
    );
    expect(Effect.runSync(result).valid).toEqual(false);
  });
});
