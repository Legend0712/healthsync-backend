const fs = require("fs/promises");
const path = require("path");

/**
 * Lightweight JSON-file persistence helper.
 * Centralizes file I/O so controllers never touch fs directly,
 * and writes are serialized per-file to avoid concurrent-write corruption.
 */

const writeQueues = new Map(); // filePath -> Promise chain, serializes writes per file

function resolveDataPath(fileName) {
  return path.join(__dirname, "..", "data", fileName);
}

async function readJSON(fileName) {
  const filePath = resolveDataPath(fileName);
  const raw = await fs.readFile(filePath, "utf-8");
  try {
    return JSON.parse(raw);
  } catch (err) {
    throw new Error(`Failed to parse JSON in ${fileName}: ${err.message}`);
  }
}

function writeJSON(fileName, data) {
  const filePath = resolveDataPath(fileName);

  // Chain writes to the same file so two near-simultaneous requests
  // (e.g. two POSTs landing in the same tick) can't interleave writes.
  const previous = writeQueues.get(filePath) || Promise.resolve();

  const next = previous
    .catch(() => {}) // don't let a prior failure block future writes
    .then(() => fs.writeFile(filePath, JSON.stringify(data, null, 2), "utf-8"));

  writeQueues.set(filePath, next);
  return next;
}

module.exports = { readJSON, writeJSON };
