# Local Business Website Benchmark Kit

A local-only template kit for publishing original benchmark reports such as:

> 2026 Local Business Website Benchmark: 1,000 Sites Checked for Phone Links, Schema, Forms, Speed, and Mobile CTAs

The kit helps turn anonymized aggregate QA results into a repeatable report asset. It is designed for editorial links, resource page placements, course references, agency newsletters, and chart citations.

## Publish Position

This is a linkable data-report asset, not a crawler. Use it after collecting and anonymizing results from legitimate audits or opted-in datasets. The public angle should be practical and cite-worthy:

- What percentage of local business websites have click-to-call links?
- How often do sites include LocalBusiness schema?
- How many landing pages have visible mobile CTAs?
- How many forms pass a basic endpoint/configuration check?
- Which categories or regions show the biggest gaps?

The finished public report can support:

- Resource page placement on local SEO, web design, and agency-tool lists.
- Original-data citations from blogs, newsletters, courses, and journalists.
- Visual/chart assets with natural source attribution.
- Follow-up templates such as launch checklists, schema checklists, and client report docs.

## What Is Included

- `data/sample-sites.csv` - anonymized sample-site schema with no client-identifying domains.
- `data/aggregate-results.csv` - sample aggregate benchmark rows.
- `charts/chart-data.json` - chart-ready series based on the sample aggregate data.
- `methodology.md` - repeatable methodology and inclusion/exclusion rules.
- `templates/report-outline.md` - public report outline.
- `src/benchmark.mjs` - local CSV parsing and markdown summary generation.
- `bin/adpages-benchmark-report.mjs` - CLI for generating a summary markdown file.
- `scripts/check.mjs` - validates file presence, schemas, local-only code, and sample output.
- `scripts/smoke.mjs` - generates a small markdown summary from the sample aggregate data.

## Usage

```bash
npm --prefix templates/reports/local-business-website-benchmark run check
npm --prefix templates/reports/local-business-website-benchmark run smoke
```

Generate a summary from the sample aggregate data:

```bash
npm --prefix templates/reports/local-business-website-benchmark run generate:sample
```

The CLI can also be run directly:

```bash
node templates/reports/local-business-website-benchmark/bin/adpages-benchmark-report.mjs \
  --aggregate templates/reports/local-business-website-benchmark/data/aggregate-results.csv \
  --out /tmp/local-business-benchmark-summary.md
```

## Data Policy

This kit does not scrape websites, call external APIs, or send data anywhere. It processes local aggregate CSV/JSON only. The sample files use anonymized categories and buckets, not real business names, domains, contacts, or client examples.

## Publishing Blockers

Before publishing a real report, finish these items:

- Replace sample rows with a real, lawful, anonymized dataset.
- Review methodology with an SEO/analytics reviewer before making public claims.
- Produce final charts from the locked dataset and keep chart labels consistent.
- Add a public report URL, canonical URL, source citation, and last-updated date.
- Add citations for definitions, data-collection constraints, and any third-party benchmarks.
- Confirm that the report does not expose client names, domains, emails, phone numbers, or proprietary lead data.
- Have a human review headline claims so they match the dataset exactly.

## Publisher

Built by [AdPages from A1 Local](https://a1local.com.au/extensions/) as a free, dependency-light resource for local-service marketers, web designers, and small business site owners.
