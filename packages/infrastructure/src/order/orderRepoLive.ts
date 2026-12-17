import { DuplicateOrderItemError, OrderItem } from '@neptune/domain';
import { Effect, Layer, Schema } from 'effect';
import { Database } from '../database/Database';
import {
  OrderNotFoundError,
  OrderRepo,
  OrderRepoError,
  type IOrderRepo,
  Order,
  type OrderId,
} from '@neptune/domain';
import type postgres from 'postgres';
import { databaseLive } from '../database/databaseLive';
import { fail } from 'effect/Effect';

const isPostgresError = (
  cause: unknown,
): cause is { code: string; constraint_name?: string } =>
  typeof cause === 'object' &&
  cause !== null &&
  'code' in cause &&
  typeof cause.code === 'string';

const toOrderRepoError2 = (cause: unknown) => {
  if (cause instanceof OrderNotFoundError) {
    return cause;
  }

  if (
    isPostgresError(cause) &&
    cause.code === '23505' &&
    cause.constraint_name === 'order_items_order_product_unique'
  ) {
    return new DuplicateOrderItemError();
  }

  return new OrderRepoError(
    cause instanceof Error ? cause.message : 'Database operation failed',
    { cause },
  );
};

const toOrderRepoError = (cause: unknown) =>
  new OrderRepoError(
    cause instanceof Error ? cause.message : 'Database operation failed',
    { cause },
  );

const toOrder = (row: postgres.Row): Order => ({
  id: row.id,
  customerId: row.customer_id,
  amount: Number(row.amount),
  currency: row.currency,
  status: row.status,
  items: [],
});

const buildOrderItems = (order: Order, orderItems: postgres.Row[]): Order => ({
  ...order,
  items: orderItems.map(
    i =>
      ({
        id: i.id,
        orderId: i.order_id,
        productId: i.product_id,
        quantity: Number(i.quantity),
        unitPrice: Number(i.unit_price),
      }) satisfies OrderItem,
  ),
});

const makePostgresOrderRepo = Effect.gen(function* () {
  const db = yield* Database;

  return {
    insert: (order: Order) => {
      return Effect.tryPromise({
        catch: toOrderRepoError,
        try: async () => {
          await db.sql`
            INSERT INTO orders (
              id,
              customer_id,
              amount,
              currency,
              status
            )
            VALUES (
              ${order.id},
              ${order.customerId},
              ${order.amount},
              ${order.currency},
              ${order.status}
            )
          `;
        },
      });
    },

    findById: (
      id: OrderId,
    ): Effect.Effect<Order, OrderRepoError | OrderNotFoundError> => {
      return Effect.tryPromise({
        catch: toOrderRepoError,
        try: async () => {
          return db.sql.begin(
            'isolation level repeatable read, read only',
            async tx => {
              const rows = await tx`
                        SELECT
                          id,
                          customer_id,
                          amount,
                          currency,
                          status
                        FROM orders
                        WHERE id = ${id}
                      `;

              if (rows[0] !== void 0) {
                const itemRows = await tx`
                            SELECT
                              id,
                              order_id,
                              product_id,
                              quantity,
                              unit_price
                            FROM order_items
                            WHERE order_id = ${id}
                          `;

                return buildOrderItems(toOrder(rows[0]), itemRows);
              } else return void 0;
            },
          );
        },
      })
        .pipe(
          Effect.flatMap(order =>
            order === void 0
              ? Effect.fail(new OrderNotFoundError())
              : Effect.succeed(order),
          ),
        )

        .pipe(
          Effect.flatMap(order => {
            return Schema.decodeUnknownEffect(Order)(order);
          }),
        )
        .pipe(
          Effect.catchTag('SchemaError', e =>
            fail(
              new OrderRepoError('Invalid order data from database', {
                cause: e,
              }),
            ),
          ),
        );
    },

    addItems: (orderId, items) =>
      Effect.tryPromise({
        catch: toOrderRepoError2,
        try: () =>
          db.sql.begin(async tx => {
            // 1. Lock the order and retrieve its current amount
            const existingOrder = (
              await tx`
            SELECT id, amount
            FROM orders
            WHERE id = ${orderId}
            FOR UPDATE
          `
            )[0];

            if (existingOrder === void 0) {
              throw new OrderNotFoundError();
            }

            // 2. Calculate the new total
            const addedAmount = items.reduce(
              (total, item) => total + item.quantity * item.unitPrice,
              0,
            );

            const newTotalAmount = Number(existingOrder.amount) + addedAmount;

            // 3. Insert the items
            for (const item of items) {
              await tx`
            INSERT INTO order_items (
              id, order_id, product_id, quantity, unit_price
            )
            VALUES (
              ${item.id},
              ${orderId},
              ${item.productId},
              ${item.quantity},
              ${item.unitPrice}
            )
          `;
            }

            // 4. Update the order amount
            await tx`
          UPDATE orders
          SET amount = ${newTotalAmount}
          WHERE id = ${orderId}
        `;
          }),
      }),
  } satisfies IOrderRepo;
});

export const postgresOrderRepoLive = Layer.effect(
  OrderRepo,
  makePostgresOrderRepo,
);

export const orderRepoLive = Layer.provide(postgresOrderRepoLive, databaseLive);
