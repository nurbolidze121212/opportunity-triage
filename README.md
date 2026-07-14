# Opportunity Triage

An evidence-based React dashboard for deciding which paid opportunities deserve execution time.

The model ranks work using six explicit signals:

- payment readiness;
- source verification;
- payout value;
- testability;
- competition;
- delivery speed.

Hard quality gates reject opportunities with incomplete payment terms, an unverified source, an unavailable test environment, unusually high competition, or a payout below the execution floor. The scoring logic is deterministic and runs entirely in the browser.

## Run locally

```bash
npm install
npm run dev
```

## Verify

```bash
npm run check
```

The verification command runs unit tests for the scoring and portfolio summary logic, then produces a production Vite build.

## Product decisions

- Data-dense drill-down layout keeps the queue and decision evidence visible together.
- Every input is labelled and all interactive controls have keyboard focus states.
- Status uses both text and color.
- Responsive layouts are defined for phone, tablet, laptop, and wide desktop widths.
- Reduced-motion preferences are respected.
- No opportunity, metric, or outcome is presented as paid client history; the seed data is a self-initiated operational demonstration.
