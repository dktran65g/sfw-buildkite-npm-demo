const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const app = require("../src/app");

let server;
let base;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://127.0.0.1:${server.address().port}`;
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
