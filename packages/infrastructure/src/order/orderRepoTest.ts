import {
  Order,
  OrderId,
  OrderNotFoundError,
  OrderRepo,
  OrderRepoError,
} from '@neptune/domain';
import { Effect, Layer } from 'effect';
import { fail, succeed } from 'effect/Effect';

const store = new Map<OrderId, Order>();

console.log('OrderRepo:', OrderRepo);
console.log('OrderRepo key:', OrderRepo?.key);

export const orderRepoTest = Layer.succeed(OrderRepo, {
  insert: (order: Order) =>
    Effect.sync(() => {
      store.set(order.id, order);
    }),

  findById: (id): Effect.Effect<Order, OrderRepoError | OrderNotFoundError> => {
    const a = store.get(id);
    if (a === void 0) return fail(new OrderNotFoundError(id));
    else {
      return succeed(a);
    }
  },
});
