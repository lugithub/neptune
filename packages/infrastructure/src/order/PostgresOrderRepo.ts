import { Effect, Layer } from 'effect';
import { Database } from '../database/Database';
import {
  OrderNotFoundError,
  OrderRepo,
  OrderRepoError,
  type IOrderRepo,
  type Order,
  type OrderId,
} from '@neptune/domain';
import type postgres from 'postgres';
import { databaseLive } from '../database/databaseLive';

const toOrderRepoError = (cause: unknown) =>
  new OrderRepoError(
    cause instanceof Error ? cause.message : 'Database operation failed',
  );

//  TODO validate with Schema
const toOrder = (row: postgres.Row): Order => ({
  id: row.id,
  customerId: row.customer_id,
  amount: Number(row.amount),
  currency: row.currency,
  status: row.status,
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

    findById: (id: OrderId) => {
      return Effect.tryPromise({
        catch: toOrderRepoError,
        try: async () => {
          const rows = await db.sql`
  SELECT
    id,
    customer_id,
    amount,
    currency,
    status
  FROM orders
  WHERE id = ${id}
`;

          return rows[0];
        },
      }).pipe(
        Effect.flatMap(order =>
          order === void 0
            ? Effect.fail(new OrderNotFoundError())
            : Effect.succeed(toOrder(order)),
        ),
      );
    },
  } satisfies IOrderRepo;
});

export const postgresOrderRepoLive = Layer.effect(
  OrderRepo,
  makePostgresOrderRepo,
);

export const orderRepoLive = Layer.provide(postgresOrderRepoLive, databaseLive);
