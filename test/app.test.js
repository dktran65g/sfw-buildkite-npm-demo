import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { serve } from "@hono/node-server";
import app from "../src/app.js";

let server;
let base;

// Real HTTP server on a random port, same as `npm start`.
before(async () => {
  await new Promise((resolve) => {
    server = serve({ fetch: app.fetch, port: 0 }, (info) => {
      base = `http://127.0.0.1:${info.port}`;
      resolve();
    });
  });
});

after(() => server.close());

test("GET /health returns ok", async () => {
  const res = await fetch(`${base}/health`);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { status: "ok" });
});

test("GET /stats computes count, sum, mean, sorted", async () => {
  const res = await fetch(`${base}/stats?n=3,1,2`);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { count: 3, sum: 6, mean: 2, sorted: [1, 2, 3] });
});

test("GET /stats without numbers returns 400", async () => {
  const res = await fetch(`${base}/stats`);
  assert.equal(res.status, 400);
});
