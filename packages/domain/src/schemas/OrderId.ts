import { Schema } from 'effect';

export const OrderId = Schema.String.check(Schema.isPattern(/\S/u)).pipe(
  Schema.brand('OrderId'),
);

export type OrderId = typeof OrderId.Type;
