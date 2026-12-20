import {
  DuplicateOrderItemError,
  Order,
  OrderId,
  OrderItem,
  OrderNotFoundError,
  OrderRepo,
  OrderRepoError,
} from '@neptune/domain';
import { Array, Effect, flow, Layer, Option, pipe } from 'effect';
import { sum, sumAll } from 'effect/Number';

export const orderRepoTest = Layer.effect(
  OrderRepo,
  Effect.gen(function* () {
    const store = new Map<OrderId, Order>();

    return {
      insert: (order: Order) =>
        Effect.sync(() => store.get(order.id)).pipe(
          Effect.flatMap(a =>
            a === void 0
              ? Effect.sync(() => {
                  store.set(order.id, order);
                })
              : Effect.fail(
                  new OrderRepoError('duplicate orderId', { cause: order }),
                ),
          ),
        ),

      findById: (
        id,
      ): Effect.Effect<Order, OrderRepoError | OrderNotFoundError> =>
        Effect.sync(() => store.get(id)).pipe(
          Effect.flatMap(a =>
            a === void 0
              ? Effect.fail(new OrderNotFoundError(void 0, { cause: id }))
              : Effect.succeed(a),
          ),
        ),

      addItems: (
        orderId: OrderId,
        items: readonly OrderItem[],
      ): Effect.Effect<
        void,
        OrderRepoError | OrderNotFoundError | DuplicateOrderItemError
      > =>
        Effect.sync(() => store.get(orderId)).pipe(
          Effect.flatMap(
            (
              a,
            ): Effect.Effect<
              void,
              OrderRepoError | OrderNotFoundError | DuplicateOrderItemError
            > => {
              if (a === void 0)
                return Effect.fail(
                  new OrderNotFoundError(void 0, { cause: orderId }),
                );
              else {
                const d: boolean = pipe(
                  items,
                  Array.findFirst(b =>
                    pipe(
                      a.items,
                      Array.findFirst(c => c.productId === b.productId),
                      Option.match({ onNone: () => false, onSome: () => true }),
                    ),
                  ),
                  Option.match({ onNone: () => false, onSome: () => true }),
                );

                const e: boolean = pipe(
                  items,
                  Array.map(b =>
                    pipe(
                      items,
                      Array.filter(c => c.productId === b.productId),
                      Array.length,
                    ),
                  ),
                  Array.some(b => b > 1),
                );

                if (d || e) {
                  return Effect.fail(new DuplicateOrderItemError(void 0));
                } else {
                  const newAmount = calculateNewAmount(items)(a.amount);
                  return Effect.succeed(void 0);
                }
              }
            },
          ),
        ),
    };
  }),
);

const calculateNewAmount = flow(
  Array.map((item: OrderItem) => item.quantity * item.unitPrice),
  sumAll,
  a => sum(a),
);
