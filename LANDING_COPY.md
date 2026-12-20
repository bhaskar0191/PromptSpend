# Meterline Landing Copy

## Hero

**Headline:** See where your AI spend disappears

**Subheadline:** Turn model usage into an accurate cost report, compare cheaper alternatives, and share the savings.

**Primary CTA:** Analyze my AI spend

## Social proof

> **Mocked social proof — for design review only, not a published claim**
>
> “Meterline showed our team exactly which workload was driving the bill.”
> — Maya R., Head of Platform, 120-person software company
>
> “The public report gave finance and engineering the same numbers.”
> — Alex T., Engineering Manager, Series B SaaS company

## FAQ

### 1. Is my data stored?

Plain-English descriptions are parsed without being written to the database. A report is stored only when the app creates it and is later associated with workload rows. Public reports expose report totals and model/usage fields, not email or lead details. Authentication data is stored locally in the browser as a JWT.

### 2. How accurate is this?

Cost calculations use the token counts, monthly request volume, and model rates entered or inferred in the app. Provider pricing can change, and model behavior can vary, so results are estimates rather than a guaranteed bill. Parsed values marked “Includes estimates” are inference suggestions and should be verified.

### 3. What information do I need?

For a useful report, provide the provider, model, monthly requests, average input tokens per request, and average output tokens per request. The plain-English parser can infer missing fields, but it labels them as estimates.

### 4. Can I share a report?

Yes. Meterline generates a public share link and an Open Graph image for the report. The shared page shows projected savings, current and optimized monthly costs, and public workload summaries. It does not include lead or account details.

### 5. Will this automatically switch my models?

No. Meterline recommends lower-cost alternatives and calculates projected savings, but it does not change API configuration or replace models in your application. Teams decide whether quality, latency, and task suitability support a switch.
