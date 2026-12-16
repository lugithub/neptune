export class OrderNotFoundError extends Error {
  readonly _tag = 'OrderNotFoundError';

  constructor(message?: string, options?: ErrorOptions) {
    super(message || 'Order Not Found Error', options);
  }
}
