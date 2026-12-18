# Frostline

A cold-chain dashboard with sensor ingestion, threshold hysteresis and incident acknowledgment.

[Open interactive demo](https://anhvu1107.github.io/frostline-monitor/) · [CI results](https://github.com/Anhvu1107/frostline-monitor/actions/workflows/check.yml) · [Business rules](src/domain.ts) · [API tests](test/api.test.ts)

![Frostline running with sample data](docs/preview.png)

## Try it

Acknowledge the Produce A incident. Add two samples at 4.2°C to observe recovery. Switch rooms and simulate a pair above 6°C.

The GitHub Pages demo stores sample data in your browser. Use **Reset demo** to restore the starting state. Run the server below to try the API and SQLite persistence.

## How it works

A state machine tracks each room independently. Two consecutive readings above 6°C open an incident and two at or below 5°C resolve it. Acknowledgment records operator awareness separately.

Sensor time is a sequence of synthetic five-minute ticks per room. The dashboard keeps 48 readings per sensor. Thresholds are illustrative and this demo has no equipment integration.

## Run locally

Use Node.js 24.2 or newer and npm. No external services or API keys are required.

```sh
git clone https://github.com/Anhvu1107/frostline-monitor.git
cd frostline-monitor
npm ci
npm run build
npm start
```

Open [localhost on port 3000](http://127.0.0.1:3000). Set `PORT` or `DB_PATH` to override the defaults. The local database is `telemetry.db`. For a disposable session use `DB_PATH=:memory:`.

## API

| Request | Result |
| --- | --- |
| GET `/api/telemetry` | Latest state and version |
| POST `/api/telemetry` | Check the supplied version, apply a command and persist the result |
| GET `/api/telemetry/report` | Computed current value, mean, peak and alert state by zone |
| GET `/api/telemetry/history` | Latest 30 revisions, operation names and UTC timestamps |

Send the following JSON to `POST /api/telemetry` with `Content-Type: application/json` on a fresh database. Use the latest version from GET for later edits.

```json
{
  "version": 0,
  "action": {
    "type": "sample",
    "zone": 0,
    "value": 4.2
  }
}
```

[Fastify](src/server.ts) validates input with Zod. Each write acquires a SQLite writer lock before checking the version. Malformed commands return 400, stale writes return 409 and rejected business rules return 422. A failure leaves the current revision intact.

[React](src/App.tsx) shares the TypeScript rules with the server. The connected UI checks for changes every five seconds while visible. The standalone browser demo uses local storage and cannot provide SQLite transaction guarantees.

## Verification

```sh
npm test
npm run build
npx playwright-core install chromium
npm run test:browser
```

The tests exercise the domain rules, competing updates, rollback and reopening a file-backed database. The browser check starts a temporary server and exercises the built UI at 1360 and 390 pixels. Use `npm run dev:demo` to iterate on the standalone version.

## Scope

This is a local, single-workspace portfolio app with synthetic data. The API binds to loopback and has no user authentication. Each revision stores a whole snapshot for straightforward recovery and inspection. For a shared deployment, add identity and permissions, normalize growing collections and define a retention policy before exposing the service.

