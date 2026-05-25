import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildBenchmarkSummary, readCsv } from '../src/benchmark.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const requiredFiles = [
  'README.md',
  'PRIVACY.md',
  'package.json',
  'data/sample-sites.csv',
  'data/aggregate-results.csv',
  'charts/chart-data.json',
  'templates/report-outline.md',
  'methodology.md',
  'src/benchmark.mjs',
  'bin/adpages-benchmark-report.mjs',
  'scripts/check.mjs',
  'scripts/smoke.mjs'
];

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

function readJson(relativePath) {
  return JSON.parse(fs.readFileSync(path.join(root, relativePath), 'utf8'));
}

function assertRequiredFiles() {
  for (const relativePath of requiredFiles) {
    assert(fs.existsSync(path.join(root, relativePath)), `Missing required file: ${relativePath}`);
  }
}

function assertCsvSchema(relativePath, expectedColumns) {
  const text = fs.readFileSync(path.join(root, relativePath), 'utf8');
  const header = text.split(/\r?\n/, 1)[0].split(',');
  assert(
    expectedColumns.every((column) => header.includes(column)),
    `${relativePath} is missing expected columns: ${expectedColumns.join(', ')}`
  );
  assert(readCsv(path.join(root, relativePath)).length > 0, `${relativePath} needs at least one data row.`);
}

function assertLocalOnlyCode() {
  const codeFiles = [
    'src/benchmark.mjs',
    'bin/adpages-benchmark-report.mjs',
    'scripts/smoke.mjs'
  ];
  const forbiddenPatterns = [
    /\bfetch\s*\(/,
    /\bXMLHttpRequest\b/,
    /node:https/,
    /node:http/,
    /\baxios\b/,
    /\bpuppeteer\b/,
    /\bplaywright\b/,
    /\bcheerio\b/
  ];

  for (const relativePath of codeFiles) {
    const source = fs.readFileSync(path.join(root, relativePath), 'utf8');
    for (const pattern of forbiddenPatterns) {
      assert(!pattern.test(source), `${relativePath} contains a network or scraping dependency pattern: ${pattern}`);
    }
  }
}

function assertPrivacyPosition() {
  const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8');
  const privacy = fs.readFileSync(path.join(root, 'PRIVACY.md'), 'utf8');
  const combined = `${readme}\n${privacy}`;

  for (const phrase of ['No network calls', 'No scraping', 'local aggregate CSV/JSON', 'client names']) {
    assert(combined.includes(phrase), `Missing privacy/publishing phrase: ${phrase}`);
  }

  for (const blocker of ['real, lawful, anonymized dataset', 'methodology', 'charts', 'public report URL', 'citations']) {
    assert(readme.includes(blocker), `README publish blockers must mention ${blocker}.`);
  }
}

function assertCharts() {
  const chartData = readJson('charts/chart-data.json');
  assert(Array.isArray(chartData.charts), 'charts/chart-data.json needs a charts array.');
  assert(chartData.charts.length >= 2, 'charts/chart-data.json needs at least two chart definitions.');
  for (const chart of chartData.charts) {
    assert(chart.id && chart.type && chart.label, 'Each chart needs id, type, and label.');
    assert(Array.isArray(chart.series) && chart.series.length > 0, `Chart ${chart.id} needs series rows.`);
  }
}

function assertPackage() {
  const pkg = readJson('package.json');
  assert(pkg.private === true, 'Package should stay private until publishing metadata is finalized.');
  assert(pkg.scripts?.check === 'node scripts/check.mjs', 'Missing check script.');
  assert(pkg.scripts?.smoke === 'node scripts/smoke.mjs', 'Missing smoke script.');
  assert(!pkg.dependencies, 'This kit should not need runtime dependencies.');
}

function assertSummaryBuilds() {
  const markdown = buildBenchmarkSummary({
    aggregatePath: path.join(root, 'data', 'aggregate-results.csv'),
    title: 'Check Summary',
    period: 'Local check'
  });

  assert(markdown.includes('# Check Summary'), 'Generated summary is missing the title.');
  assert(markdown.includes('Sample size: 1000'), 'Generated summary is missing the sample size.');
  assert(markdown.includes('Local Business Schema'), 'Generated summary is missing a schema metric.');
}

assertRequiredFiles();
assertPackage();
assertCsvSchema('data/sample-sites.csv', [
  'site_id',
  'business_category',
  'region_bucket',
  'market_size_bucket',
  'platform_bucket',
  'source_bucket',
  'checked_month'
]);
assertCsvSchema('data/aggregate-results.csv', [
  'metric',
  'segment',
  'sample_size',
  'passed',
  'failed',
  'pass_rate',
  'insight'
]);
assertCharts();
assertPrivacyPosition();
assertLocalOnlyCode();
assertSummaryBuilds();

console.log('Local Business Website Benchmark Kit check passed.');
