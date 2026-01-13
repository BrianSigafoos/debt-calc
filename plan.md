# Debt Cost Sandbox — Simplified Plan

## Goal

Create a single-page, offline-ready HTML that helps people understand credit card debt costs with simple inputs, instant results, and clear visuals.

## What stays (simplified)

- Single `index.html` with inline CSS + JS (no dependencies)
- Fast updates on every input change
- Mobile-first layout, two-column on desktop
- Clear warnings when debt grows

## Core inputs (simple)

- Balance (currency)
- APR %
- Monthly payment (currency)
- Monthly fees (currency)
- New spending per month (currency)
- Time limit (months)
- One-time payment now (currency)

## Currency toggle

- Toggle between USD and other currencies (e.g., USD, EUR, GBP, ZAR)
- Defaults in USD
- Use `Intl.NumberFormat` with a currency selector
- Simple FX field when non-USD selected

## Outputs (simple)

- Months to payoff (or “Not paid off in X months”)
- Total interest paid
- Total fees paid
- Total paid
- Balance after X months
- One-line plain-English summary

## Visuals (lightweight)

- One line chart: balance over time (SVG)
- One stacked bar: principal vs interest vs fees

## Presets (minimal)

- Pay minimum only
- Stop new spending
- Pay +$100 more

## Education cards (short)

- This month’s interest
- Why minimum payments drag out
- Fees add up

## Simulation logic (simple)

- Monthly loop with: new spend → interest → payment → fees
- Stop if paid off or time limit reached
- Show “Debt will grow” if payment <= interest + new spend

## Deliverables

- `index.html`
- Inline CSS + JS
- No external assets
