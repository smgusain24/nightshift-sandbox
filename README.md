# nightshift-sandbox

**This repository exists only as a test target for NightShift**, a tool that
reviews pull requests overnight. It is not a real product and is not meant to
be used as a library.

> ⚠️ The open pull requests in this repository contain **deliberate bugs**
> (off-by-one errors, missing null checks, injection-prone string building,
> swallowed errors, prompt-injection text, fake canary strings). They exist so
> that NightShift's reviews can be checked against known answers. Do not merge
> them, and do not copy code from them.

The `main` branch is a small, dependency-free TypeScript project. Any credential-looking
string you find in this repository is a fake canary value, never a real secret.

## Requirements

- Node.js 24 or newer (TypeScript runs through Node's built-in type stripping)
- No `npm install` needed: there are no dependencies

## Running the tests

```sh
npm test
# or
node --test "test/*.test.ts"
```

## Modules

| Module | What it does |
| --- | --- |
| `src/rateLimiter.ts` | Token-bucket rate limiter with an injectable clock |
| `src/orderTotal.ts` | Order subtotal, bulk discount, tax and shipping |
| `src/format.ts` | Formats integer cents as a money string |
| `src/slug.ts` | Turns titles into URL slugs |
| `src/store.ts` | Tiny in-memory key/value store with optional TTLs |

## License

MIT, see [LICENSE](LICENSE).
