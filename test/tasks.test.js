import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

import {
  STATUSES,
  isValidStatus,
  parseTasks,
  loadTasks,
  filterByStatus,
  countByStatus,
} from '../src/tasks.js';

const here = dirname(fileURLToPath(import.meta.url));
const FIXTURE = join(here, 'fixtures', 'tasks.json');

test('STATUSES contains only todo, doing, done', () => {
  assert.deepEqual(STATUSES, ['todo', 'doing', 'done']);
});

test('isValidStatus accepts the allowed statuses and rejects everything else', () => {
  for (const status of STATUSES) {
    assert.equal(isValidStatus(status), true);
  }
  for (const status of ['', 'pending', 'blocked', 'DONE', undefined, null, 42]) {
    assert.equal(isValidStatus(status), false);
  }
});

test('loadTasks reads and parses the fixture file', () => {
  const tasks = loadTasks(FIXTURE);
  assert.ok(Array.isArray(tasks));
  assert.equal(tasks.length, 5);
  for (const task of tasks) {
    assert.equal(typeof task.title, 'string');
    assert.ok(STATUSES.includes(task.status));
  }
});

test('loadTasks throws a descriptive error when the file does not exist', () => {
  assert.throws(
    () => loadTasks(join(here, 'fixtures', 'does-not-exist.json')),
    /cannot read tasks file/
  );
});

test('parseTasks rejects non-array data', () => {
  assert.throws(() => parseTasks({}), /must contain an array of tasks/);
});

test('parseTasks rejects a task without a title', () => {
  assert.throws(() => parseTasks([{ status: 'todo' }]), /non-empty "title"/);
});

test('parseTasks rejects a task with an invalid status', () => {
  assert.throws(
    () => parseTasks([{ title: 'x', status: 'blocked' }]),
    /invalid status "blocked"/
  );
});

test('countByStatus counts tasks per status plus the total', () => {
  const tasks = [
    { title: 'a', status: 'todo' },
    { title: 'b', status: 'doing' },
    { title: 'c', status: 'done' },
    { title: 'd', status: 'todo' },
  ];
  assert.deepEqual(countByStatus(tasks), { todo: 2, doing: 1, done: 1, total: 4 });
});

test('filterByStatus returns only the tasks with the requested status', () => {
  const tasks = [
    { title: 'a', status: 'todo' },
    { title: 'b', status: 'done' },
    { title: 'c', status: 'todo' },
  ];
  assert.deepEqual(filterByStatus(tasks, 'todo'), [
    { title: 'a', status: 'todo' },
    { title: 'c', status: 'todo' },
  ]);
});

test('filterByStatus throws on an invalid status', () => {
  assert.throws(() => filterByStatus([], 'blocked'), /invalid status/);
});
