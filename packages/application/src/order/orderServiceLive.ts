import {
  addOrderItem,
  DuplicateOrderItemError,
  Order,
  OrderId,
  OrderItem,
  OrderRepo,
} from '@neptune/domain';
import { Effect, Layer } from 'effect';
import { OrderService } from './OrderService';
import { orderRepoLive } from '@neptune/infrastructure';

export const orderServiceLive = Layer.effect(
  OrderService,
  Effect.gen(function* () {
    const repo = yield* OrderRepo;

    return {
      addItems: (orderId: OrderId, items: readonly OrderItem[]) =>
        Effect.gen(function* () {
          const order = yield* repo.findById(orderId);

          yield* validateOrderItems(order, items);

          yield* repo.addItems(order.id, items);

          return yield* repo.findById(order.id);
        }),
    };
  }),
).pipe(Layer.provide(orderRepoLive));

const validateOrderItems = (
  order: Order,
  items: readonly OrderItem[],
): Effect.Effect<Order, DuplicateOrderItemError> => {
  return Effect.reduce(
    items,
    () => order,
    (order, item) => addOrderItem(order, item),
  );
};
