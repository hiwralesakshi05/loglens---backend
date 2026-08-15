const { lookupCountry } = require('./geoip');

function detectBruteForce(entries, thresholds = { count: 5, windowSeconds: 60 }) {
  const failedLoginsByIP = {};

  for (const entry of entries) {
    if (entry.status === 401) {
      if (!failedLoginsByIP[entry.ip]) {
        failedLoginsByIP[entry.ip] = [];
      }
      failedLoginsByIP[entry.ip].push(entry);
    }
  }

  const flaggedIPs = new Set();

  for (const ip of Object.keys(failedLoginsByIP)) {
    const attempts = failedLoginsByIP[ip];
    if (attempts.length >= thresholds.count) {
      flaggedIPs.add(ip);
    }
  }

  for (const entry of entries) {
    if (entry.status === 401 && flaggedIPs.has(entry.ip)) {
      entry.threats.push({ type: 'brute_force', severity: 'high' });
      entry.isAttack = true;
    }
  }

  return entries;
}

function buildTimeline(entries) {
  const attackEntries = entries.filter(e => e.isAttack);
  const countsByHour = {};

  for (const entry of attackEntries) {
    const date = new Date(entry.timestamp.replace(':', ' ').replace(/:/g, ':'));
    let hourLabel;

    if (isNaN(date.getTime())) {
      hourLabel = 'unknown';
    } else {
      hourLabel = `${date.getHours()}:00`;
    }

    countsByHour[hourLabel] = (countsByHour[hourLabel] || 0) + 1;
  }

  return Object.entries(countsByHour)
    .map(([hour, count]) => ({ hour, count }))
    .sort((a, b) => a.hour.localeCompare(b.hour));
}

function buildThreatTypeBreakdown(entries) {
  const countsByType = {};

  for (const entry of entries) {
    for (const threat of entry.threats) {
      countsByType[threat.type] = (countsByType[threat.type] || 0) + 1;
    }
  }

  return Object.entries(countsByType).map(([type, count]) => ({ type, count }));
}

async function buildSummary(entries) {
  const byIP = {};

  for (const entry of entries) {
    if (!entry.isAttack) continue;

    if (!byIP[entry.ip]) {
      byIP[entry.ip] = { ip: entry.ip, attackCount: 0, types: {} };
    }

    byIP[entry.ip].attackCount += 1;

    for (const threat of entry.threats) {
      byIP[entry.ip].types[threat.type] = (byIP[entry.ip].types[threat.type] || 0) + 1;
    }
  }

  const attackers = Object.values(byIP).sort((a, b) => b.attackCount - a.attackCount);

  for (const attacker of attackers) {
    attacker.country = await lookupCountry(attacker.ip);
  }

  return {
    totalLines: entries.length,
    totalAttacks: entries.filter(e => e.isAttack).length,
    topAttackers: attackers,
    timeline: buildTimeline(entries),
    threatTypes: buildThreatTypeBreakdown(entries)
  };
}

module.exports = { detectBruteForce, buildSummary };