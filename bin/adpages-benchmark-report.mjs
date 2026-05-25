#!/usr/bin/env node
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { writeBenchmarkSummary } from '../src/benchmark.mjs';

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function readArgs(argv) {
  const args = {
    aggregate: path.join(packageRoot, 'data', 'aggregate-results.csv'),
    out: '',
    title: '2026 Local Business Website Benchmark',
    period: 'Sample dataset'
  };

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    const next = argv[index + 1];

    if (arg === '--aggregate') {
      args.aggregate = next;
      index += 1;
    } else if (arg === '--out') {
      args.out = next;
      index += 1;
    } else if (arg === '--title') {
      args.title = next;
      index += 1;
    } else if (arg === '--period') {
      args.period = next;
      index += 1;
    } else if (arg === '--help' || arg === '-h') {
      args.help = true;
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  return args;
}

function printHelp() {
  console.log(`Usage: adpages-benchmark-report [options]

Options:
  --aggregate <path>  Local aggregate CSV path
  --out <path>        Optional markdown output path
  --title <title>     Report title
  --period <period>   Reporting period label
`);
}

try {
  const args = readArgs(process.argv.slice(2));
  if (args.help) {
    printHelp();
    process.exit(0);
  }

  const markdown = writeBenchmarkSummary({
    aggregatePath: path.resolve(args.aggregate),
    outputPath: args.out ? path.resolve(args.out) : '',
    title: args.title,
    period: args.period
  });

  if (args.out) {
    console.log(`Wrote benchmark summary to ${args.out}`);
  } else {
    console.log(markdown);
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}

