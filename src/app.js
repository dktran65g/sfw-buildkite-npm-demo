import { Hono } from "hono";
import _ from "lodash";

const app = new Hono();

app.get("/health", (c) => c.json({ status: "ok" }));

// GET /stats?n=3,1,2  ->  { count, sum, mean, sorted }
app.get("/stats", (c) => {
  const numbers = String(c.req.query("n") || "")
    .split(",")
    .filter((s) => s.trim() !== "")
    .map(Number)
    .filter((x) => Number.isFinite(x));
  if (numbers.length === 0) {
    return c.json({ error: "pass numbers as ?n=1,2,3" }, 400);
  }
  return c.json({
    count: numbers.length,
    sum: _.sum(numbers),
    mean: _.mean(numbers),
    sorted: _.sortBy(numbers),
  });
});

export default app;
