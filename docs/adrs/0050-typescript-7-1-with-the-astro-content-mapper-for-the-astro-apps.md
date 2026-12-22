---
type: adr
title: TypeScript 7.1 with the Astro content mapper for the Astro apps
description: apps/web and apps/devdocs move from TypeScript 6 and astro check to TypeScript 7.1 with @astrojs/ts-content-mapper, so the whole repo is on TS 7. Supersedes ADR 0010's TS 6 exception.
tags: [tooling, dx]
status: stable
generated: { by: okq/0.9.1, at: 2026-12-22T14:03:42Z }
---

# TypeScript 7.1 with the Astro content mapper for the Astro apps

## Status

Accepted. Supersedes the "`apps/web` uses TypeScript 6 for `astro check`"
point of [ADR 0010](0010-typescript-7.md); the rest of 0010 stands. Applies to
the marketing site ([ADR 0003](0003-astro-for-the-marketing-site.md)) and the
developer docs ([ADR 0026](0026-astro-starlight-for-the-developer-docs-site.md)).

## Context

`@astrojs/check` runs on the TS 6 JavaScript API and refuses TypeScript 7, so
the two Astro apps stayed on TS 6 and Dependabot was told to ignore TypeScript
majors ([ADR 0049](0049-github-actions-ci-and-dependabot.md)). TypeScript 7.1
added content mappers, a hook that lets `tsc` read non-TS files. Astro ships
`@astrojs/ts-content-mapper` for `.astro` files and points users to it as the
replacement for `astro check`.

## Decision

- Both apps use TypeScript 7.1+ and register `@astrojs/ts-content-mapper` for
  `.astro` in their tsconfig (`contentMappers`). `@astrojs/check` is removed.
- `typecheck` runs `astro sync` (content collection and `astro:*` types) and
  then `tsc --noEmit --runExternalCode`. The flag is required because a
  content mapper runs code from `node_modules`.
- `apps/devdocs` wraps this in [scripts/typecheck.ts](../../apps/devdocs/scripts/typecheck.ts):
  starlight-openapi ships TypeScript source that fails our strict options and
  `skipLibCheck` does not cover `.ts` files. The wrapper fails only on
  diagnostics in the app's own files, which is what `astro check` reported.

## Consequences

One TypeScript major in the repo, and the Astro apps typecheck at TS 7 speed.
The content mapper is new and labelled experimental by Astro. If it regresses,
pin it or go back to TS 6 with `astro check` for that app. The Dependabot
ignore for TypeScript majors is removed, so TS 8 is proposed like any other
major.
