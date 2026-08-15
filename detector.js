const fs = require('fs');

const signatures = JSON.parse(fs.readFileSync('./signatures.json', 'utf-8'));

function detectThreats(logEntry) {
  const threats = [];

  let decodedPath;
  try {
    decodedPath = decodeURIComponent(logEntry.path);
  } catch (err) {
    decodedPath = logEntry.path;
  }

  for (const [type, sig] of Object.entries(signatures)) {
    for (const pattern of sig.patterns) {
      const regex = new RegExp(pattern, 'i');
      if (regex.test(decodedPath)) {
        threats.push({ type, severity: sig.severity });
        break;
      }
    }
  }

  return threats;
}

module.exports = { detectThreats };