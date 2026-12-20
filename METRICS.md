# Meterline Metrics

## North Star metric

The North Star metric is **qualified public reports shared per month**: a report that contains verified usage, is shared with at least one external stakeholder, and comes from a company with at least $10,000 in monthly LLM spend or 50+ employees. This is a stronger signal than daily active users because Meterline is a diagnostic that users need only after a bill spike, budget review, or model-selection decision. A shared report demonstrates completed analysis and visible cross-team distribution.

## Input metrics

1. **Report-completion rate:** completed reports divided by started analyses. This measures whether intake, parsing, cost calculation, and report creation work.
2. **Public-link share rate:** reports with at least one copy/share event divided by completed reports. This measures the product's unique distribution loop.
3. **Qualified-lead conversion:** qualified company emails or sales conversations divided by reports shared. This measures whether report usage turns into a real sales opportunity.

## Instrumentation

Instrument first:
- parser start, success, empty result, fallback use, and validation failure;
- workload completeness and inferred-field count;
- report calculation and report creation success;
- report, workload, and lead creation timestamps and failures;
- public-link copy/share, public report views, and referrers;
- lead qualification fields, call bookings, and payment conversion.

Use an event schema with anonymous report IDs and non-sensitive usage aggregates. Do not send raw descriptions or customer billing data into generic analytics until privacy and retention rules are defined.

## Direction-change threshold

Change direction if, after 60 completed reports, qualified public reports shared is below 20% or report-to-qualified-lead conversion is below 5%. Also change direction if public reports are frequently created but fewer than 10% are shared, because that indicates the report is useful only inside the original session rather than as a distribution artifact. Conversely, if 10,000+ monthly LLM-spend customers share reports and conversion remains above 10%, continue investing in distribution and the report workflow.
