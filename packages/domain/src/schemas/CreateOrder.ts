import { Schema } from 'effect';

export const CreateOrder = Schema.Struct({
  customerId: Schema.String,
  amount: Schema.Finite,
  currency: Schema.Literal('USD'),
});

type CreateOrder = typeof CreateOrder.Type;
