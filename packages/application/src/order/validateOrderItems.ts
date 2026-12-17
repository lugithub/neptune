import {
  addOrderItem,
  DuplicateOrderItemError,
  Order,
  OrderItem,
} from '@neptune/domain';
import { Effect } from 'effect';
import { OrderItemOrderMismatchError } from './OrderItemOrderMismatchError';

export const validateOrderItems = (
  order: Order,
  items: readonly OrderItem[],
): Effect.Effect<
  Order,
  DuplicateOrderItemError | OrderItemOrderMismatchError
> => {
  return items.some(({ orderId }) => orderId !== order.id)
    ? Effect.fail(
        new OrderItemOrderMismatchError(
          order.id,
          items.map(({ orderId }) => orderId),
        ),
      )
    : Effect.reduce(
        items,
        () => order,
        (order, item) => addOrderItem(order, item),
      );
};
