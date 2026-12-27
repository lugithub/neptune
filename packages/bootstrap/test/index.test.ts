import { describe, expect, it } from 'vitest';
import { bootstrapMessage } from '../src/index';

describe('bootstrap', () => {
  it('exposes a ready message', () => {
    expect(bootstrapMessage).toBe('bootstrap: ready');
  });
});
