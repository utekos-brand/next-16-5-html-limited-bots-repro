# `htmlLimitedBots: /.*/` + `cacheComponents`: hydration error #418 on Vercel (Next.js 16.5.0)

Minimal reproduction created from `npx create-next-app -e reproduction-template`.

## Setup

- `next.config.ts`: `cacheComponents: true` and `htmlLimitedBots: /.*/`, the [documented way to fully disable streaming metadata](https://nextjs.org/docs/app/api-reference/config/next-config-js/htmlLimitedBots#disabling).
- `app/layout.tsx`: static `metadata`, `{children}`, then a `<footer>`.
- `app/page.tsx`: a `<main>` with one `<Suspense>` around a component that calls `await connection()`.

## Steps

1. Deploy this app to Vercel with `next@16.5.0`.
2. Open `/` in a regular browser and check the console.

## Observed

- **Console:** `Minified React error #418; ... args[]=HTML` on every load.
- **Response headers:** `x-nextjs-prerender: 1`, `x-vercel-cache: HIT`. The prerendered PPR shell is served to a browser even though `htmlLimitedBots` matches every user agent.
- **Shell markup:** `</main><!--$--><!--/$--><!--/&--><footer>`. The empty Suspense boundary after `</main>` belongs to the streaming-metadata shell, and the client tree does not render it.

## Expected

With `htmlLimitedBots: /.*/`, no request should receive a streaming-metadata shell. With `next@16.4.6`, the same app on Vercel responds with `x-vercel-cache: BYPASS`, a dynamic render, and no hydration error.

## Results on Vercel (4 December 2026)

| Branch | `next` | Response for `/` (browser UA) | After `</main>` | #418 |
| --- | --- | --- | --- | --- |
| `main` | 16.5.0 | `x-nextjs-prerender: 1`, `x-vercel-cache: PRERENDER`/`HIT` | `<!--$--><!--/$-->` | Yes |
| `next-16.6.0-canary.2` | 16.6.0-canary.2 | `x-nextjs-prerender: 1`, `x-vercel-cache: PRERENDER` | `<!--$--><!--/$-->` | Same shell as 16.5.0 |
| `next-16.4.6` | 16.4.6 | `x-vercel-cache: BYPASS` (dynamic render) | none | No mismatching shell |

The 16.5.0 build is deployed at https://repro-jade.vercel.app. The control branches were deployed as protected previews, so deploy them yourself to compare. The #418 console error was checked in a browser for 16.5.0. For 16.4.6 and canary, only the served headers and HTML were checked.

## Notes

- **Locally:** `next build && next start` does not reproduce, because the local server honours `htmlLimitedBots` and renders blocking metadata. `.next/server/app/index.html` still contains the extra boundary.
- **Where it probably comes from:** `next@16.5.0` added the `supportsHtmlLimitedBotPrerenders` adapter capability (`dist/build/adapter/build-complete.js`, `getPrerenderBypassFor`). When the adapter declares it, the `user-agent` condition for the `htmlLimitedBots` pattern is removed from the prerender `bypassFor` list. `next@16.4.6` has no such capability.
- **Not the cause:** the Vercel 16.5.0 output also repeats the `noModule` polyfill `<script>` at the start of the resume stream. Removing it from the served HTML does not stop #418. Removing only the empty boundary after `</main>` does.
