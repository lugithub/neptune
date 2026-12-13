import { type Effect, fail, succeed } from 'effect/Effect';
import type { Order } from './Order';
import type { OrderItem } from './OrderItem';
import { findFirst } from 'effect/Array';
import { Option, pipe } from 'effect';

export const addOrderItem = (
  order: Order,
  item: OrderItem,
): Effect<Order, DuplicateOrderItemError> => {
  return pipe(
    order.items,
    findFirst(i => i.productId === item.productId),
    Option.match({
      onNone: () => succeed({ ...order, items: [...order.items, item] }),
      onSome: () => fail(new DuplicateOrderItemError()),
    }),
  );
};

export class DuplicateOrderItemError extends Error {
  readonly _tag = 'DuplicateOrderItemError';

  constructor(options?: ErrorOptions) {
    super('An item with this product already exists in the order', options);
  }
}
