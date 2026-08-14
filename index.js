#!/usr/bin/env node

import process from 'node:process';

import { STATUSES, loadTasks, filterByStatus, countByStatus } from './src/tasks.js';

function printHelp() {
  console.log(
    [
      'Task Lens — view tasks from data/tasks.json',
      '',
      'Usage:',
      '  node index.js                     Show a summary of task counts per status',
      '  node index.js --status <status>   List tasks with the given status',
      '  node index.js --help              Show this help',
      '',
      `Allowed statuses: ${STATUSES.join(', ')}`,
    ].join('\n')
  );
}

/**
 * @param {string[]} argv
 * @returns {{ help: boolean, status: string | null }}
 */
function parseArgs(argv) {
  const args = { help: false, status: null };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      args.help = true;
    } else if (arg === '--status') {
      const value = argv[i + 1];
      if (value === undefined || value.startsWith('--')) {
        throw new Error('--status requires a value (todo, doing or done)');
      }
      args.status = value;
      i += 1;
    } else {
      throw new Error(`unknown argument: "${arg}"`);
    }
  }
  return args;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    printHelp();
    return;
  }

  const tasks = loadTasks();

  if (args.status !== null) {
    const filtered = filterByStatus(tasks, args.status);
    console.log(`${args.status} (${filtered.length}):`);
    for (const task of filtered) {
      console.log(`- ${task.title}`);
    }
    return;
  }

  const counts = countByStatus(tasks);
  for (const status of STATUSES) {
    console.log(`${status.padEnd(6)}${counts[status]}`);
  }
  console.log(`total ${counts.total}`);
}

try {
  main();
} catch (error) {
  console.error(`error: ${error.message}`);
  process.exitCode = 1;
}
