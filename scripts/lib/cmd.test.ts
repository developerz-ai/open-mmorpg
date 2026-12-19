import { expect, test } from 'bun:test';
import { run, runInherit } from './cmd.ts';

// `kill -9 $$` ends the shell by a signal, so Bun reports no exit code at all.
const SIGNALLED = ['sh', '-c', 'kill -9 $$'];

test('run reports a signal-ended process as a failure, not a null code', () => {
  expect(run(SIGNALLED).code).toBe(1);
  expect(run(['sh', '-c', 'exit 3']).code).toBe(3);
});

test('runInherit reports a signal-ended process as a failure, not a null code', () => {
  expect(runInherit(SIGNALLED)).toBe(1);
  expect(runInherit(['true'])).toBe(0);
});
