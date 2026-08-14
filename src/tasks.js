import { readFileSync } from 'node:fs';

/** The only allowed task statuses. */
export const STATUSES = Object.freeze(['todo', 'doing', 'done']);

/** Default location of the tasks file, relative to the working directory. */
export const DEFAULT_TASKS_PATH = 'data/tasks.json';

/** @param {unknown} status @returns {boolean} */
export function isValidStatus(status) {
  return STATUSES.includes(status);
}

/**
 * Validate a parsed JSON value and normalize it into an array of
 * { title, status } tasks. Throws a descriptive TypeError on bad input.
 *
 * @param {unknown} data parsed JSON content
 * @returns {Array<{ title: string, status: string }>}
 */
export function parseTasks(data) {
  if (!Array.isArray(data)) {
    throw new TypeError('tasks.json must contain an array of tasks');
  }
  return data.map((task, index) => {
    if (task === null || typeof task !== 'object' || Array.isArray(task)) {
      throw new TypeError(`task #${index + 1} must be an object`);
    }
    if (typeof task.title !== 'string' || task.title.trim() === '') {
      throw new TypeError(`task #${index + 1} is missing a non-empty "title"`);
    }
    if (!isValidStatus(task.status)) {
      throw new TypeError(
        `task #${index + 1} has invalid status "${String(task.status)}" ` +
          `(allowed: ${STATUSES.join(', ')})`
      );
    }
    return { title: task.title, status: task.status };
  });
}

/**
 * Read and parse the tasks file.
 *
 * @param {string} [filePath] path to the JSON file (default: data/tasks.json)
 * @returns {Array<{ title: string, status: string }>}
 */
export function loadTasks(filePath = DEFAULT_TASKS_PATH) {
  let raw;
  try {
    raw = readFileSync(filePath, 'utf8');
  } catch (error) {
    throw new Error(`cannot read tasks file "${filePath}": ${error.message}`);
  }
  let data;
  try {
    data = JSON.parse(raw);
  } catch (error) {
    throw new SyntaxError(`invalid JSON in "${filePath}": ${error.message}`);
  }
  return parseTasks(data);
}

/**
 * Return only the tasks whose status matches.
 *
 * @param {Array<{ title: string, status: string }>} tasks
 * @param {string} status one of STATUSES
 * @returns {Array<{ title: string, status: string }>}
 */
export function filterByStatus(tasks, status) {
  if (!isValidStatus(status)) {
    throw new RangeError(`invalid status "${String(status)}" (allowed: ${STATUSES.join(', ')})`);
  }
  return tasks.filter((task) => task.status === status);
}

/**
 * Count tasks per status and in total.
 *
 * @param {Array<{ title: string, status: string }>} tasks
 * @returns {{ todo: number, doing: number, done: number, total: number }}
 */
export function countByStatus(tasks) {
  const counts = { todo: 0, doing: 0, done: 0, total: tasks.length };
  for (const task of tasks) {
    if (isValidStatus(task.status)) {
      counts[task.status] += 1;
    }
  }
  return counts;
}
