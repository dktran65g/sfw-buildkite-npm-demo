# sfw-buildkite-npm-demo

Small [Hono](https://hono.dev) + lodash app used to show Buildkite CI installing npm packages through the
[Socket Firewall](https://docs.socket.dev) running on AWS ECS Fargate in a private CI VPC.

## Why Hono and not Express

The demo org's Socket policy blocks every `0.x` version (rule "Alerts in version 0.*"). Express 5
depends on `cookie@0.7.x`, `forwarded@0.2.0` and `iconv-lite@0.7.x`, and `forwarded` and `iconv-lite`
have never published a 1.x, so no override can get Express past that rule. Hono and
`@hono/node-server` have no dependencies, so the whole install is three packages:

| Package | Version |
|---|---|
| `hono` | 5.0.2 |
| `@hono/node-server` | 2.1.11 |
| `lodash` | 4.18.1 |

Hono 5 is ESM-only and needs Node 22.12 or later, so the project uses `"type": "module"`.

## Branches

| Branch | What happens on Buildkite |
|---|---|
| `main` | `npm ci` downloads every package through the Socket Firewall, then `npm test` passes |
| `demo/blocked-dependency` | adds `peacenotwar@9.1.3` (protestware); the firewall returns 403 and the build fails |

## How the build proves the firewall path

`.buildkite/ci.sh` runs `npm ci --loglevel http` and fails the build if any package was fetched
directly from `registry.npmjs.org` or if nothing went through the firewall. The lockfile keeps the
standard `registry.npmjs.org` URLs; npm swaps that host for the configured registry
(`replace-registry-host` defaults to `npmjs`).

The agents get their npm settings from the Elastic CI Stack boot script:

- `npm_config_registry=https://socket-firewall.ci.internal/npm/`
- `NODE_EXTRA_CA_CERTS=/etc/socket-firewall/ca.pem` (demo CA for the internal ALB)

The pipeline targets `queue: default` and `stack: socket-firewall-demo-buildkite`, so it only runs on
agents inside the CI VPC.

## Run locally

```bash
npm ci
npm test
npm start   # http://localhost:3000/stats?n=3,1,2
```
