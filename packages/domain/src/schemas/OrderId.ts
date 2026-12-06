import { Schema } from 'effect';

export const OrderId = Schema.String.pipe(Schema.brand('OrderId'));

export type OrderId = typeof OrderId.Type;
