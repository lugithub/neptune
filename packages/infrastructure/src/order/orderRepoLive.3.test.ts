import {
  succeed,
  runPromise,
  provide,
  catchTag,
  gen,
  flatMap,
  fail,
} from 'effect/Effect';
import { describe, expect, it } from 'vitest';
import { createOrder, OrderRepo, OrderItem, OrderId } from '@neptune/domain';
import { Layer, Schema, pipe } from 'effect';
import { orderRepoLive, postgresOrderRepoLive } from './orderRepoLive';
import { orderIdGeneratorLive } from './orderIdGeneratorLive';
import { databaseFailing } from '../database/databaseConnectionFailure';

describe('orderRepoLive', () => {
  it('addItems', async () => {
    const order = await runPromise(
      insertAddItemsFind({
        customerId: 'customer-456',
        amount: 20,
        currency: 'USD',
      }),
    );

    expect(order.amount).toBe(35);
    expect(order.items.length).toBe(2);
    expect(order.items[0].productId).toBe('product 1');
    expect(order.items[1].productId).toBe('product 2');
  });

  it('addItemsToNotFoundOrder', async () => {
    return await runPromise(
      pipe(
        orderNotFound({
          customerId: 'customer-456',
          amount: 20,
          currency: 'USD',
        }),
        flatMap(() => fail(new Error('expect OrderNotFoundError'))),
        catchTag('OrderNotFoundError', e => {
          expect(e._tag).toEqual('OrderNotFoundError');
          expect(e.message).toEqual('Order Not Found Error');

          return succeed('done');
        }),
      ),
    );
  });

  it('rollbackAfterFailAddItems', async () => {
    const order = await runPromise(
      insert({
        customerId: 'customer-456',
        amount: 20,
        currency: 'USD',
      }),
    );

    await runPromise(
      pipe(
        rollbackAfterFailAddItems(order.id),
        flatMap(() => fail(new Error('expect rollback'))),
        catchTag('OrderRepoError', e => {
          expect(e._tag).toEqual('OrderRepoError');
          expect(e.message).toContain(
            'duplicate key value violates unique constraint',
          );

          return succeed('done');
        }),
      ),
    );

    const orderInDb = await runPromise(findById(order.id));
    expect(orderInDb.amount).toBe(20);
    expect(orderInDb.items.length).toBe(0);
  });

  it.only('addItemsWithDbUnableToConnect', async () => {
    await runPromise(
      pipe(
        addItemsWithDbUnableToConnect({
          customerId: 'customer-456',
          amount: 20,
          currency: 'USD',
        }),
        flatMap(() => fail(new Error('expect Connection refused'))),
        catchTag('OrderRepoError', e => {
          expect(e.cause).toBeInstanceOf(Error);
          expect(e.message).toBe('Connection refused');
          return succeed('done');
        }),
      ),
    );
  });
});

const insertAddItemsFind = (input: unknown) =>
  gen(function* () {
    const orderRepo = yield* OrderRepo;
    const order = yield* createOrder(input);
    yield* orderRepo.insert(order);

    yield* orderRepo.addItems(
      order.id,
      [
        Schema.decodeUnknownSync(OrderItem)({
          id: 'order item 4',
          orderId: order.id,
          productId: 'product 1',
          quantity: 1,
          unitPrice: 0.99,
        }),
        Schema.decodeUnknownSync(OrderItem)({
          id: 'order item 5',
          orderId: order.id,
          productId: 'product 2',
          quantity: 1,
          unitPrice: 0.99,
        }),
      ],
      35,
    );

    const data = yield* orderRepo.findById(order.id);
    return data;
  }).pipe(provide(Layer.merge(orderIdGeneratorLive, orderRepoLive)));

const orderNotFound = (input: unknown) =>
  gen(function* () {
    const orderRepo = yield* OrderRepo;
    const order = yield* createOrder(input);

    yield* orderRepo.addItems(
      order.id,
      [
        Schema.decodeUnknownSync(OrderItem)({
          id: 'order item 4',
          orderId: order.id,
          productId: 'product 1',
          quantity: 1,
          unitPrice: 0.99,
        }),
        Schema.decodeUnknownSync(OrderItem)({
          id: 'order item 5',
          orderId: order.id,
          productId: 'product 2',
          quantity: 1,
          unitPrice: 0.99,
        }),
      ],
      35,
    );
  }).pipe(provide(Layer.merge(orderIdGeneratorLive, orderRepoLive)));

const insert = (input: unknown) =>
  gen(function* () {
    const orderRepo = yield* OrderRepo;
    const order = yield* createOrder(input);
    yield* orderRepo.insert(order);
    return order;
  }).pipe(provide(Layer.merge(orderIdGeneratorLive, orderRepoLive)));

const rollbackAfterFailAddItems = (orderId: OrderId) =>
  gen(function* () {
    const orderRepo = yield* OrderRepo;

    yield* orderRepo.addItems(
      orderId,
      [
        Schema.decodeUnknownSync(OrderItem)({
          id: 'order item 6',
          orderId: orderId,
          productId: 'product 1',
          quantity: 1,
          unitPrice: 0.99,
        }),
        Schema.decodeUnknownSync(OrderItem)({
          id: 'order item 6',
          orderId: orderId,
          productId: 'product 2',
          quantity: 1,
          unitPrice: 0.99,
        }),
      ],
      35,
    );
  }).pipe(provide(Layer.merge(orderIdGeneratorLive, orderRepoLive)));

const findById = (orderId: OrderId) =>
  gen(function* () {
    const orderRepo = yield* OrderRepo;
    const data = yield* orderRepo.findById(orderId);
    return data;
  }).pipe(provide(orderRepoLive));

const addItemsWithDbUnableToConnect = (input: unknown) =>
  gen(function* () {
    const orderRepo = yield* OrderRepo;
    const order = yield* createOrder(input);

    yield* orderRepo.addItems(
      order.id,
      [
        Schema.decodeUnknownSync(OrderItem)({
          id: 'order item 4',
          orderId: order.id,
          productId: 'product 1',
          quantity: 1,
          unitPrice: 0.99,
        }),
      ],
      35,
    );
  }).pipe(
    provide(
      Layer.merge(
        orderIdGeneratorLive,
        Layer.provide(postgresOrderRepoLive, databaseFailing),
      ),
    ),
  );
