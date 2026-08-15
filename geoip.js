const fetch = require('node-fetch');

const PRIVATE_IP_PATTERNS = [
  /^10\./,
  /^192\.168\./,
  /^172\.(1[6-9]|2[0-9]|3[0-1])\./,
  /^127\./
];

function isPrivateIP(ip) {
  return PRIVATE_IP_PATTERNS.some(pattern => pattern.test(ip));
}

async function lookupCountry(ip) {
  if (isPrivateIP(ip)) {
    return 'Private/Internal';
  }

  try {
    const response = await fetch(`http://ip-api.com/json/${ip}?fields=status,country`);
    const data = await response.json();

    if (data.status === 'success') {
      return data.country;
    }

    return 'Unknown';
  } catch (err) {
    console.error(`GeoIP lookup failed for ${ip}:`, err.message);
    return 'Unknown';
  }
}

module.exports = { lookupCountry, isPrivateIP };