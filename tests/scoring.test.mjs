import test from "node:test";
import assert from "node:assert/strict";
import { scoreOpportunity, summarizeOpportunities } from "../src/scoring.js";

const viable = {
  payout: 500,
  competition: 20,
  testability: 5,
  deliveryHours: 8,
  paymentReady: true,
  sourceVerified: true,
};

test("high-confidence work is marked ready", () => {
  const result = scoreOpportunity(viable);
  assert.equal(result.recommendation, "ready");
  assert.ok(result.score >= 70);
  assert.deepEqual(result.blockers, []);
});

test("missing payment terms force rejection", () => {
  const result = scoreOpportunity({ ...viable, paymentReady: false });
  assert.equal(result.recommendation, "reject");
  assert.ok(result.blockers.includes("Payment terms are incomplete"));
});

test("unavailable test environment force rejection", () => {
  const result = scoreOpportunity({ ...viable, testability: 0 });
  assert.equal(result.recommendation, "reject");
  assert.ok(result.blockers.some((blocker) => blocker.includes("cannot be tested")));
});

test("unusually high competition is an explicit blocker", () => {
  const result = scoreOpportunity({ ...viable, competition: 80 });
  assert.equal(result.recommendation, "reject");
  assert.ok(result.blockers.includes("Competition is unusually high"));
});

test("payouts below the execution floor are rejected", () => {
  const result = scoreOpportunity({ ...viable, payout: 10 });
  assert.equal(result.recommendation, "reject");
  assert.ok(result.blockers.includes("Payout is below the execution floor"));
});

test("portfolio summary separates qualified and rejected value", () => {
  const summary = summarizeOpportunities([
    { ...viable, id: "good" },
    { ...viable, id: "bad", payout: 300, paymentReady: false },
  ]);
  assert.equal(summary.readyCount, 1);
  assert.equal(summary.qualifiedValue, 500);
  assert.equal(summary.rejectedValue, 300);
  assert.equal(summary.evaluated.length, 2);
});
