import type { ErrorRequestHandler } from 'express';

export const errorMiddleware: ErrorRequestHandler = (
  error,
  _req,
  res,
  _next,
) => {
  const result = toHttpError(error);

  if (result.status >= 500) {
    console.error('Unexpected server error:', error);
  } else if (result.status >= 400) {
    console.error('expected server error:', error);
  }

  res.status(result.status).json(result.body);
};

const toHttpError = (e: unknown) => {
  if (
    typeof e === 'object' &&
    e !== null &&
    '_tag' in e &&
    (e._tag === 'CreateOrderError' || e._tag === 'OrderAmountTooLowError')
  ) {
    return {
      status: 400,
      body: {
        error:
          'message' in e && typeof e.message === 'string'
            ? e.message
            : 'Invalid order',
      },
    };
  }

  return {
    status: 500,
    body: { error: 'Internal server error' },
  };
};
