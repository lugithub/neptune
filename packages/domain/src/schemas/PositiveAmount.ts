import { Schema } from 'effect';

export const PositiveAmount = Schema.Finite.check(
  Schema.isGreaterThanOrEqualTo(0),
);

export type PositiveAmount = typeof PositiveAmount;
