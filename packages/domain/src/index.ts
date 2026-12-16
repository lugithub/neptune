import { Schema } from 'effect';

export * from './order/DuplicateOrderItemError';
export * from './order/OrderId';
export * from './order/OrderIdGenerator';
export * from './order/Order';
export * from './order/OrderItem';
export * from './order/OrderNotFoundError';
export * from './order/OrderRepo';
export * from './order/OrderRepoError';
export * from './order/PositiveNumber';

export * from './order/addOrderItem';
export * from './order/createOrder';
export * from './order/orderIdGeneratorTest';

/** Branded id for a User. */
export const UserId = Schema.String.pipe(Schema.brand('UserId'));
export type UserId = typeof UserId.Type;

/** Branded, pattern-checked email address. */
export const Email = Schema.String.check(
  Schema.isPattern(/^[^@\s]+@[^@\s]+\.[^@\s]+$/),
).pipe(Schema.brand('Email'));
export type Email = typeof Email.Type;

export class User extends Schema.Class<User>('User')({
  id: UserId,
  name: Schema.NonEmptyString,
  email: Email,
}) {}

export class Greeting extends Schema.Class<Greeting>('Greeting')({
  recipient: Schema.NonEmptyString,
  message: Schema.String,
}) {}

export const makeGreeting = (recipient: string): Greeting =>
  new Greeting({ recipient, message: `Hello, ${recipient}!` });
