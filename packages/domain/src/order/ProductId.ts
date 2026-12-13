import { Schema } from 'effect';

export const ProductId = Schema.String.check(Schema.isPattern(/\S/u)).pipe(
  Schema.brand('ProductId'),
);

export type ProductId = typeof ProductId.Type;
