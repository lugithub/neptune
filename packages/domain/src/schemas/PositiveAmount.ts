import { Schema } from 'effect';

export const PositiveAmount = Schema.Finite.check(Schema.isGreaterThan(0));

export type PositiveAmount = typeof PositiveAmount;
