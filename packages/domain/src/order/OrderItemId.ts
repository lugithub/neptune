import { Schema } from 'effect';

export const OrderItemId = Schema.String.check(Schema.isPattern(/\S/u)).pipe(
  Schema.brand('OrderItemId'),
);

export type OrderItemId = typeof OrderItemId.Type;
