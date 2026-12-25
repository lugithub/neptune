import { describe, expect, it } from 'vitest';
import { jobMessage } from '../src/job';

describe('job', () => {
  it('has a startup message', () => {
    expect(jobMessage).toContain('job');
  });
});
