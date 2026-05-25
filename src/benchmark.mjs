import fs from 'node:fs';
import path from 'node:path';

export function parseCsv(text) {
  const rows = [];
  let field = '';
  let row = [];
  let quoted = false;

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    const next = text[index + 1];

    if (quoted) {
      if (char === '"' && next === '"') {
        field += '"';
        index += 1;
      } else if (char === '"') {
        quoted = false;
      } else {
        field += char;
      }
      continue;
    }

    if (char === '"') {
      quoted = true;
      continue;
    }

    if (char === ',') {
      row.push(field);
      field = '';
      continue;
    }

    if (char === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
      continue;
    }

    if (char !== '\r') {
      field += char;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  if (rows.length === 0) {
    return [];
  }

  const headers = rows.shift().map((header) => header.trim());
  return rows
    .filter((values) => values.some((value) => value.trim() !== ''))
    .map((values) => Object.fromEntries(headers.map((header, index) => [header, values[index] ?? ''])));
}

export function readCsv(filePath) {
  return parseCsv(fs.readFileSync(filePath, 'utf8'));
}

export function normaliseMetric(metric) {
  return String(metric)
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function toNumber(value, fieldName) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) {
    throw new Error(`Expected numeric ${fieldName}, received "${value}"`);
  }
  return parsed;
}

export function summariseAggregate(rows) {
  if (!Array.isArray(rows) || rows.length === 0) {
    throw new Error('Aggregate rows are required.');
  }

  const required = ['metric', 'segment', 'sample_size', 'passed', 'failed', 'pass_rate', 'insight'];
  const allRows = rows.map((row, index) => {
    for (const column of required) {
      if (!Object.prototype.hasOwnProperty.call(row, column) || String(row[column]).trim() === '') {
        throw new Error(`Missing ${column} in aggregate row ${index + 1}.`);
      }
    }

    const sampleSize = toNumber(row.sample_size, 'sample_size');
    const passed = toNumber(row.passed, 'passed');
    const failed = toNumber(row.failed, 'failed');
    const passRate = toNumber(row.pass_rate, 'pass_rate');

    if (passed + failed !== sampleSize) {
      throw new Error(`Passed and failed counts do not match sample size in row ${index + 1}.`);
    }

    return {
      metric: row.metric,
      label: normaliseMetric(row.metric),
      segment: row.segment,
      sampleSize,
      passed,
      failed,
      passRate,
      insight: row.insight
    };
  });

  const allSitesRows = allRows.filter((row) => row.segment === 'All sites');
  const primaryRows = allSitesRows.length > 0 ? allSitesRows : allRows;
  const topStrength = [...primaryRows].sort((a, b) => b.passRate - a.passRate)[0];
  const biggestGap = [...primaryRows].sort((a, b) => a.passRate - b.passRate)[0];
  const totalSampleSize = Math.max(...primaryRows.map((row) => row.sampleSize));

  return {
    totalSampleSize,
    primaryRows,
    allRows,
    topStrength,
    biggestGap
  };
}

export function buildBenchmarkSummary(options = {}) {
  const {
    aggregatePath,
    title = 'Local Business Website Benchmark Summary',
    period = 'Sample reporting period',
    sourceNote = 'Synthetic sample data for template validation only.'
  } = options;

  if (!aggregatePath) {
    throw new Error('aggregatePath is required.');
  }

  const aggregateRows = readCsv(aggregatePath);
  const summary = summariseAggregate(aggregateRows);
  const metricLines = summary.primaryRows
    .map((row) => `- ${row.label}: ${row.passRate.toFixed(1)}% passed (${row.passed}/${row.sampleSize}). ${row.insight}`)
    .join('\n');

  return [
    `# ${title}`,
    '',
    `Reporting period: ${period}`,
    '',
    `Sample size: ${summary.totalSampleSize} anonymized local business websites.`,
    '',
    '## Headline Findings',
    '',
    `- Strongest sample metric: ${summary.topStrength.label} at ${summary.topStrength.passRate.toFixed(1)}%.`,
    `- Biggest sample gap: ${summary.biggestGap.label} at ${summary.biggestGap.passRate.toFixed(1)}%.`,
    '- Treat this scaffold output as a template until a real reviewed dataset replaces the sample rows.',
    '',
    '## Metric Summary',
    '',
    metricLines,
    '',
    '## Source Note',
    '',
    sourceNote,
    ''
  ].join('\n');
}

export function writeBenchmarkSummary(options = {}) {
  const { outputPath } = options;
  const markdown = buildBenchmarkSummary(options);

  if (!outputPath) {
    return markdown;
  }

  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, markdown, 'utf8');
  return markdown;
}

