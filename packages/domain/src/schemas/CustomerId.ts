import { Schema } from 'effect';

export const CustomerId = Schema.String.check(Schema.isPattern(/\S/u))
  .check(Schema.isMinLength(1))
  .pipe(Schema.brand('CustomerId'));

export type CustomerId = typeof CustomerId.Type;
