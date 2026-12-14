import { describe, expect, it } from 'vitest';
import {
  createOrder,
  OrderId,
  OrderRepo,
  OrderItem,
  PositiveNumber,
} from '@neptune/domain';
import { Effect, Layer, Schema } from 'effect';
import { orderRepoLive } from './orderRepoLive';
import { orderIdGeneratorLive } from './orderIdGeneratorLive';
import { succeed } from 'effect/Effect';

const testProgram = (input: unknown) =>
  Effect.gen(function* () {
    const orderRepo = yield* OrderRepo;
    const order = yield* createOrder(input);
    yield* orderRepo.insert(order);
    const data = yield* orderRepo.findById(order.id);
    return data;
  }).pipe(Effect.provide(Layer.merge(orderIdGeneratorLive, orderRepoLive)));

const testProgram2 = (input: unknown) =>
  Effect.gen(function* () {
    const orderRepo = yield* OrderRepo;

    const orderId: OrderId = Schema.decodeUnknownSync(OrderId)(input);
    const order = yield* orderRepo.findById(orderId);
    return order;
  }).pipe(Effect.provide(orderRepoLive));

const testProgram3 = (input: unknown) =>
  Effect.gen(function* () {
    const orderRepo = yield* OrderRepo;

    const orderId: OrderId = Schema.decodeUnknownSync(OrderId)(input);
    const newTotalAmount: PositiveNumber =
      Schema.decodeUnknownSync(PositiveNumber)(0.99);

    const order = yield* orderRepo.addItems(
      orderId,
      [
        Schema.decodeUnknownSync(OrderItem)({
          id: 'order item 1',
          orderId,
          productId: 'product 1',
          quantity: 1,
          unitPrice: 0.99,
        }),
      ],
      newTotalAmount,
    );
    return order;
  }).pipe(Effect.provide(orderRepoLive));

describe('orderRepoLive', () => {
  it('insert and find', async () => {
    const order = await Effect.runPromise(
      testProgram({
        customerId: 'customer-456',
        amount: 99.5,
        currency: 'USD',
      }),
    );

    expect(order.customerId).toEqual('customer-456');
  });

  it('find existing order with no items', async () => {
    const order = await Effect.runPromise(
      testProgram2('d2e662b6-f05b-45e4-ba45-2f1f48f6e1ab'),
    );

    expect(order.customerId).toEqual('customer-456');
    expect(order.items.length).toEqual(0);
  });

  it('add items', async () => {
    await Effect.runPromise(
      testProgram3('d2e662b6-f05b-45e4-ba45-2f1f48f6e1ab'),
    );

    const order = await Effect.runPromise(
      testProgram2('d2e662b6-f05b-45e4-ba45-2f1f48f6e1ab'),
    );

    expect(order.customerId).toEqual('customer-456');
    expect(order.items.length).toEqual(1);
  });

  it('find existing order with items', async () => {
    const order = await Effect.runPromise(
      testProgram2('d2e662b6-f05b-45e4-ba45-2f1f48f6e1ab'),
    );

    expect(order.customerId).toEqual('customer-456');
    expect(order.items.length).toEqual(1);
  });

  it('find no order and return OrderNotFoundError', async () => {
    await Effect.runPromise(
      testProgram2('d2e662b6-f05b-45e4-ba45-2f1f48f6e1abbbbbbb')
        .pipe(
          Effect.map(() => {
            throw new Error('Expected OrderNotFoundError');
          }),
        )
        .pipe(
          Effect.catchTag('OrderNotFoundError', e =>
            succeed(expect(e._tag).toEqual('OrderNotFoundError')),
          ),
        ),
    );
  });

  it.only('EUR and return OrderRepoError', async () => {
    await Effect.runPromise(
      testProgram2('ab2922b4-6ac1-4b94-ac3b-e1d9d02d76a2')
        .pipe(
          Effect.map(() => {
            throw new Error('Expected OrderRepoError');
          }),
        )
        .pipe(
          Effect.catchTag('OrderRepoError', e => {
            expect(e._tag).toEqual('OrderRepoError');
            expect(e.message).toEqual('Invalid order data from database');
            expect(e.cause).toBeDefined();
            return succeed(true);
          }),
        ),
    );
  });
});
