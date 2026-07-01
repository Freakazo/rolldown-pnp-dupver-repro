# Rolldown + Yarn PnP (loose mode) duplicate-version mis-resolution

Minimal reproduction of a **Vite 8 / Rolldown** module-resolution bug under **Yarn PnP loose mode**.

## Summary

When `pnpMode: loose` + `pnpFallbackMode: all` are set, Rolldown's resolver (oxc-resolver) resolves a
duplicated transitive dependency to the **wrong major version's bare-cache copy**, whereas Node's own PnP
loader resolves it correctly.

Here, `@emotion/react@11` imports `{ registerStyles } from '@emotion/utils'`:
- **Correct** (Node PnP): `@emotion/utils@1.4.x` — exports `registerStyles`.
- **Rolldown** picks: `@emotion/utils@0.11.x` (pulled by `@emotion/core@10`) — no `registerStyles` →
  `[MISSING_EXPORT] "registerStyles" is not exported by …@emotion-utils-npm-0.11.3….zip…`.

## Environment
- vite 8.1.0 · rolldown 1.1.3 · oxc_resolver 11.14.2 (bundled) · pnp 0.12.5 (bundled)
- Yarn 4.12.0 · Node 24 · macOS/Linux

## Reproduce
```bash
yarn install
yarn build      # ❌ fails: [MISSING_EXPORT] registerStyles (loose mode is set in .yarnrc.yml)
```

## Control (proves loose mode is the trigger)
Edit `.yarnrc.yml`, remove these two lines:
```yaml
pnpMode: loose
pnpFallbackMode: all
```
Then:
```bash
yarn install
yarn build      # ✅ succeeds — Rolldown resolves @emotion/utils@1.4.x correctly
```

## Topology
- `consumer-a` → `@emotion/react@11` + `react@18`  (root entry imports this)
- `consumer-c` → `@emotion/react@11` + `react@17`
- `consumer-b` → `@emotion/core@10` (brings bare-cache `@emotion/utils@0.11`) + `@emotion/react@11` + `react@19`

## Cross-check with Node's resolver
`node --require ./.pnp.cjs verify-resolution.mjs` prints the version Node's PnP loader resolves
`@emotion/utils` to from each importer (correctly 1.4.x) — contrasting Rolldown's bundle result.

Related: https://github.com/yarnpkg/berry/issues/7071
