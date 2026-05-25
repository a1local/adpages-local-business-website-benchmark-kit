import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outputDir = path.join(root, '.tmp');
const outputPath = path.join(outputDir, 'smoke-summary.md');

fs.rmSync(outputDir, { recursive: true, force: true });

execFileSync(
  process.execPath,
  [
    path.join(root, 'bin/adpages-benchmark-report.mjs'),
    '--aggregate',
    path.join(root, 'data/aggregate-results.csv'),
    '--out',
    outputPath,
    '--title',
    'Smoke Test Local Business Website Benchmark',
    '--period',
    'Sample aggregate data'
  ],
  { cwd: root, stdio: 'pipe' }
);

const markdown = fs.readFileSync(outputPath, 'utf8');

if (!markdown.includes('# Smoke Test Local Business Website Benchmark')) {
  throw new Error('Smoke summary title was not generated.');
}

if (!markdown.includes('Sample size: 1000 anonymized local business websites.')) {
  throw new Error('Smoke summary sample size was not generated.');
}

if (!markdown.includes('## Metric Summary')) {
  throw new Error('Smoke summary metric section was not generated.');
}

fs.rmSync(outputDir, { recursive: true, force: true });

console.log('Smoke generated and verified a markdown benchmark summary from local sample aggregate data.');
