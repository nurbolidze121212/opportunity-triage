const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export function scoreOpportunity(opportunity) {
  const payout = Number(opportunity.payout) || 0;
  const competition = clamp(Number(opportunity.competition) || 0, 0, 100);
  const testability = clamp(Number(opportunity.testability) || 0, 0, 5);
  const deliveryHours = Math.max(1, Number(opportunity.deliveryHours) || 1);

  const paymentScore = opportunity.paymentReady ? 20 : 0;
  const sourceScore = opportunity.sourceVerified ? 15 : 0;
  const valueScore = clamp(Math.round((payout / 500) * 25), 3, 25);
  const testabilityScore = testability * 4;
  const competitionScore = Math.round((100 - competition) / 10);
  const speedScore = clamp(Math.round(10 - deliveryHours / 8), 0, 10);

  const score = clamp(
    paymentScore +
      sourceScore +
      valueScore +
      testabilityScore +
      competitionScore +
      speedScore,
    0,
    100,
  );

  const blockers = [];
  if (!opportunity.paymentReady) blockers.push("Payment terms are incomplete");
  if (!opportunity.sourceVerified) blockers.push("Source is not independently verified");
  if (testability < 2) blockers.push("Required environment cannot be tested reliably");
  if (competition >= 75) blockers.push("Competition is unusually high");
  if (payout < 25) blockers.push("Payout is below the execution floor");

  let recommendation = "prepare";
  if (blockers.length > 0) recommendation = "reject";
  else if (score >= 70) recommendation = "ready";

  return {
    score,
    recommendation,
    blockers,
    breakdown: {
      payment: paymentScore,
      source: sourceScore,
      value: valueScore,
      testability: testabilityScore,
      competition: competitionScore,
      speed: speedScore,
    },
  };
}

export function summarizeOpportunities(opportunities) {
  const evaluated = opportunities.map((opportunity) => ({
    ...opportunity,
    evaluation: scoreOpportunity(opportunity),
  }));

  const qualified = evaluated.filter(
    ({ evaluation }) => evaluation.recommendation !== "reject",
  );

  return {
    evaluated,
    readyCount: evaluated.filter(
      ({ evaluation }) => evaluation.recommendation === "ready",
    ).length,
    qualifiedValue: qualified.reduce(
      (total, opportunity) => total + Number(opportunity.payout || 0),
      0,
    ),
    rejectedValue: evaluated
      .filter(({ evaluation }) => evaluation.recommendation === "reject")
      .reduce(
        (total, opportunity) => total + Number(opportunity.payout || 0),
        0,
      ),
    averageScore: evaluated.length
      ? Math.round(
          evaluated.reduce(
            (total, opportunity) => total + opportunity.evaluation.score,
            0,
          ) / evaluated.length,
        )
      : 0,
  };
}
