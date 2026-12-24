# Testing & DX — deterministic, AI-testable

> **`bun test`** for unit/component source-contract checks, **Playwright** E2E against the in-memory mock backend (`VITE_USE_MOCKS=true`) — in CI, and local via [`bin/test-e2e`](../../../../bin/test-e2e) — **Biome** as the format/lint gate. The [dark-only theme](../design-system/README.md) (no toggle) makes screenshots deterministic → stable visual diffs → an **AI agent can author and verify tests**, which is how this repo is built. → [architecture/09 §Testing](../../../architecture/09-operator-web.md).

## The pyramid
| Layer | Tooling | Scope |
|---|---|---|
| **Unit** | `bun test` | Pure logic: [Zod schemas](../data-layer/README.md), [`interpolate`/`t()`](../i18n/README.md), utils |
| **Component** | `bun test` | A component's states — assert loading/error/data wire the right [`t()`](../i18n/README.md) keys |
| **E2E** | Playwright | Browser flows against the **in-memory mock backend** (register → log in → view armory), not proof of live gateway/worldsvc integration |
| **Visual** | Playwright screenshots | Deterministic diffs — see below |

Component tests target the [three-state pattern](../app-shell/README.md): mock the [query hook](../data-layer/README.md), assert each of pending / error / data renders the right `t()` key. A missing string shows `⟦key⟧` — a **failing** assertion, so [i18n gaps fail tests](../i18n/README.md), loudly.

## Deterministic → AI-testable
The [dark-only theme](../design-system/README.md) is the enabler. **No toggle, no `prefers-color-scheme`, no per-user theme** means one canonical render → **screenshot diffs are stable**, not flaky. That determinism is what lets an **AI agent author, run, and verify** tests without a human eyeballing pixels — the point of an AI-built repo.

Pin the other non-determinism sources too: freeze time (`page.clock.setFixedTime` in the visual specs: the feed prints relative times), stub live data at the [query boundary](../data-layer/README.md), fixed viewport. Deterministic input + deterministic theme = a diff that only moves when the UI actually changed.

## Biome — the gate
**Biome** is format + lint, non-negotiable in CI. No `any` (TS strict), no bare literals where [`t()`](../i18n/README.md) belongs, no raw hex where [tokens](../design-system/README.md) belong — caught mechanically, not in review.

## What CI runs
After dependency installation, the [web job](../../../../.github/workflows/ci.yml) runs these commands from the repository root, on every PR and every push to `main`:

```
bun run lint                                 # Biome — format + lint
bun run typecheck                            # tsc --noEmit
bun test                                     # unit + component (source-contract checks)
bun run --filter @omm/web test:e2e           # Playwright — every spec under apps/web/e2e
bun run --filter @omm/web test:e2e:shop      # Playwright — cash-shop specs, app served with the shop on
bun run --filter @omm/web build              # production build
```
[The guard](../../../../scripts/lib/e2e-ci.test.ts) pins each command exactly once, whole, in that order, unconditional and fail-fast, on `ubuntu-latest` with a 10-minute job timeout. Never add a file name after `test:e2e`: CI once ran a single named spec, and the other nine rotted unseen for months. A missing browser fails the launch, and so the job.

The shop specs skip in the default run and run in the second one, which sets `CASH_SHOP_ENABLED=true`. When a browser step fails, screenshots, diffs and first-retry traces are uploaded as the `playwright-artifacts` artifact.

**CI baselines are read-only.** `updateSnapshots: 'none'` under `CI` rejects missing or mismatched baselines instead of regenerating them. To change one on purpose, take the `*-actual.png` from the failed run's artifact, look at it beside the old one, and commit it: fonts differ between machines, so a baseline made locally may not match the runner.

The local [`bin/check`](../../../../bin/check) web lane in [`scripts/lib/gate.ts`](../../../../scripts/lib/gate.ts) runs the same commands except the browser ones. Run those yourself, with Chromium installed by [`bin/setup`](../../../../bin/setup):

```sh
CI=true bun run --filter @omm/web test:e2e        # also bin/test-e2e
CI=true bun run --filter @omm/web test:e2e:shop
```

The [Playwright config](../../../../apps/web/playwright.config.ts) names specs `.e2e.ts` so Bun does not discover them, caps Chromium at two workers, and starts Vite with `VITE_USE_MOCKS=true`.

## AI-agent authorable
Everything above compounds for agents: typed boundaries mean a wrong shape **won't compile**; loud `⟦key⟧` and stable screenshots mean a regression is **visible in a diff**; deterministic renders mean a test either passes or points at a real change. An agent writes the [thin route](../app-shell/README.md) + hook + component + test in one pass and verifies itself.

## Distilled from
| Reimagines | Keep | Fix |
|---|---|---|
| Manual QA click-throughs | Catching regressions | **Automated `bun test` + Playwright** |
| Flaky snapshot suites (theme/time drift) | Visual regression coverage | **Deterministic dark theme + frozen clock** → stable diffs |
| Lint/format bikeshed in review | Consistent code | **Biome as the gate** — mechanical, not opinion |
| Human-eyeballed verification | Confidence a change works | **AI-testable** determinism — agent verifies itself |

## Rules
- **`bun test`** for unit/component source-contract checks; **Playwright** E2E against the in-memory mock backend (`VITE_USE_MOCKS=true`).
- **Assert on [`t()`](../i18n/README.md) output** — `⟦key⟧` in a test is a failure.
- **Determinism is a test requirement** — dark-only theme, frozen time, stubbed queries, fixed viewport.
- **Biome is the gate** — TS strict, no `any`, no bare literals, no raw hex.
- **Browser tests gate CI, not `bin/check`** — a green local gate is not browser proof; run both browser commands above after a UI change.

## Links
[app-shell](../app-shell/README.md) · [design-system](../design-system/README.md) · [i18n](../i18n/README.md) · [data-layer](../data-layer/README.md) · [index](../README.md) · [architecture/09](../../../architecture/09-operator-web.md) · [game-server](../../game-server/README.md) · [mock backend](../../../../apps/web/src/lib/mock) · [CLAUDE.md](../../../../CLAUDE.md)
