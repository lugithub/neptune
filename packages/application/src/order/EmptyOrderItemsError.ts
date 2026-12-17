export class EmptyOrderItemsError extends Error {
  readonly _tag = 'EmptyOrderItemsError';

  constructor(options?: ErrorOptions) {
    super('empty order items', options);
  }
}
