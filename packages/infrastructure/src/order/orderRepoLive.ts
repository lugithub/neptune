import { OrderItem } from '@neptune/domain';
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

const toOrderRepoError2 = (cause: unknown) =>
  cause instanceof OrderNotFoundError
    ? cause
    : new OrderRepoError(
        cause instanceof Error ? cause.message : 'Database operation failed',
        { cause },
      );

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

    addItems: (orderId, items, newTotalAmount) =>
      Effect.tryPromise({
        try: () =>
          db.sql.begin(async tx => {
            // 1. Verify the order exists
            const a = (
              await tx`
                SELECT
                  id,
                  customer_id,
                  amount,
                  currency,
                  status
                FROM orders
                WHERE id = ${orderId}
                FOR UPDATE
                `
            )[0];
            if (a === void 0) throw new OrderNotFoundError();

            // 2. Insert each order item
            for (const i of items) {
              await tx`
                INSERT INTO order_items (
                  id,
                  order_id,
                  product_id,
                  quantity,
                  unit_price
                )
                VALUES (
                  ${i.id},
                  ${orderId},
                  ${i.productId},
                  ${i.quantity},
                  ${i.unitPrice}
                )
                `;
            }

            // 3. Update orders.amount
            await tx`
              update orders
              set amount = ${Number(newTotalAmount)}
              where id=${orderId}
            `;
          }),
        catch: toOrderRepoError2,
      }),
  } satisfies IOrderRepo;
});
// set amount = ${a.amount + sumAll(items.map(i => i.quantity * i.unitPrice))}

export const postgresOrderRepoLive = Layer.effect(
  OrderRepo,
  makePostgresOrderRepo,
);

export const orderRepoLive = Layer.provide(postgresOrderRepoLive, databaseLive);
