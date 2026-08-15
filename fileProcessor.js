const fs = require('fs');
const readline = require('readline');
const { parseLine } = require('./parser');
const { detectThreats } = require('./detector');
const { detectBruteForce, buildSummary } = require('./aggregator');

async function processLogFile(filePath) {
  let results = [];

  const fileStream = fs.createReadStream(filePath);
  const rl = readline.createInterface({
    input: fileStream,
    crlfDelay: Infinity
  });

  for await (const line of rl) {
    const parsed = parseLine(line);
    if (parsed) {
      const threats = detectThreats(parsed);
      parsed.threats = threats;
      parsed.isAttack = threats.length > 0;
      results.push(parsed);
    }
  }

  results = detectBruteForce(results);
const summary = await buildSummary(results);
  return { entries: results, summary };
}

module.exports = { processLogFile };