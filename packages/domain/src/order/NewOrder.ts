import { Schema } from 'effect';
import { CustomerId } from './CustomerId';
import { PositiveNumber } from './PositiveNumber';

export const NewOrder = Schema.Struct({
  customerId: CustomerId,
  amount: PositiveNumber,
  currency: Schema.Literal('USD'),
});

export type NewOrder = typeof NewOrder.Type;
