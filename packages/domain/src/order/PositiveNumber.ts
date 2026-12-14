import { Schema } from 'effect';

export const PositiveNumber = Schema.Finite.check(Schema.isGreaterThan(0));

export type PositiveNumber = typeof PositiveNumber.Type;
