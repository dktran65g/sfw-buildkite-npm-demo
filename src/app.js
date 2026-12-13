const express = require("express");
const _ = require("lodash");

const app = express();

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

// GET /stats?n=3,1,2  ->  { count, sum, mean, sorted }
app.get("/stats", (req, res) => {
  const numbers = String(req.query.n || "")
    .split(",")
    .filter((s) => s.trim() !== "")
    .map(Number)
    .filter((x) => Number.isFinite(x));
  if (numbers.length === 0) {
    return res.status(400).json({ error: "pass numbers as ?n=1,2,3" });
  }
  res.json({
    count: numbers.length,
    sum: _.sum(numbers),
    mean: _.mean(numbers),
    sorted: _.sortBy(numbers),
  });
});

module.exports = app;
