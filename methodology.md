# Methodology

This methodology is a repeatable starting point for a public local business website benchmark. Replace the sample values with the locked real dataset before publishing.

## Dataset Scope

- Unit of analysis: one public local business website.
- Suggested minimum sample: 500 sites for a smaller report, 1,000+ sites for stronger editorial claims.
- Recommended date range: one clearly stated collection window, such as `2026-02-01` to `2026-04-30`.
- Geography: define market, country, state, or city buckets before analysis.
- Categories: group businesses into broad verticals such as trades, health, professional services, home services, and retail.

## Inclusion Rules

Include a website only when:

- It represents a real local business or local service provider.
- It has a public website or landing page that can be audited lawfully.
- The audit result can be stored without personal or client-identifying details.
- The category and region bucket are clear enough for aggregation.

## Exclusion Rules

Exclude:

- Personal profile pages without a business website.
- Social media pages used as a website replacement.
- Duplicate domains or obvious mirror sites.
- Sites where publication would create a confidentiality issue.
- Rows with private contact records, lead data, or client notes.

## Metrics

Use binary pass/fail fields for the first public version:

- `click_to_call_links` - at least one visible, relevant `tel:` link.
- `local_business_schema` - valid LocalBusiness or relevant subtype JSON-LD is present.
- `visible_mobile_cta` - primary conversion action is visible or quickly reachable on mobile.
- `form_endpoint_configured` - lead/contact form appears to have a destination or handler.
- `gbp_link_present` - visible Google Business Profile or review/profile link is present.
- `core_web_vitals_ready` - passes the benchmark threshold defined before analysis.

## Aggregation Rules

- Publish aggregate metrics only unless row-level publication has been explicitly approved.
- Do not publish categories with very small sample sizes.
- Round percentages to one decimal place.
- Keep the denominator visible for every public chart.
- Separate "not applicable" from failed where the metric genuinely does not apply.

## Quality Review

Before publication:

- Re-run local checks.
- Review a random sample of source rows.
- Confirm chart values match `data/aggregate-results.csv`.
- Confirm claims in the article match the final numbers.
- Have a human reviewer check methodology wording for overclaiming.

