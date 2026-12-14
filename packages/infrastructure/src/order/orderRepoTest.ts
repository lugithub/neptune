import {
  Order,
  OrderId,
  OrderItem,
  OrderNotFoundError,
  OrderRepo,
  OrderRepoError,
  PositiveNumber,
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
    if (a === void 0)
      return fail(new OrderNotFoundError(void 0, { cause: id }));
    else {
      return succeed(a);
    }
  },

  addItems: (
    orderId: OrderId,
    items: OrderItem[],
    newTotalAmount: PositiveNumber,
  ): Effect.Effect<void, OrderRepoError | OrderNotFoundError> =>
    fail(new OrderNotFoundError()),
});
