#!/usr/bin/env bun
/**
 * bin/check — the local gate. Mirrors the ci.yml rust/web jobs and
 * content-validation.yml, less two CI-only parts: the rust-integration job (live
 * database) and the web job's browser specs. Run those with bin/test-e2e and
 * bun run --filter @omm/web test:e2e:shop; bin/setup installs Chromium.
 *
 * Local green is NOT evidence of a GitHub Actions run — CI is the source of
 * truth for merge status.
 *
 * Flags: --rust-only, --web-only.
 */
import { parseArgs } from './lib/args.ts';
import { have, runInherit } from './lib/cmd.ts';
import { buildSteps, runSteps } from './lib/gate.ts';
import { log } from './lib/log.ts';

const { flags } = parseArgs(Bun.argv.slice(2));
const webOnly = flags['web-only'] === true;
const rustOnly = flags['rust-only'] === true;

const steps = buildSteps({ rustOnly, webOnly, haveNextest: have('cargo-nextest') });
const { failed, total } = runSteps(steps, runInherit);

if (failed > 0) {
  log.fail(`${failed}/${total} checks failed — local gate only, not a GitHub Actions run`);
  process.exit(1);
}
log.ok(`all ${total} checks passed`);
log.dim('Local green excludes browsers and is not GitHub CI proof — CI is the source of truth.');
