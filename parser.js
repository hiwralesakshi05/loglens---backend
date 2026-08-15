const CLF_REGEX = /^(\S+) \S+ \S+ \[([^\]]+)\] "(\S+) (.*?) \S+" (\d{3}) (\S+) "([^"]*)" "([^"]*)"$/;

function parseLine(line) {
  const match = line.match(CLF_REGEX);

  if (!match) {
    return null;
  }

  const [ , ip, timestamp, method, path, status, size, referrer, userAgent ] = match;

  return {
    ip,
    timestamp,
    method,
    path,
    status: parseInt(status, 10),
    size,
    referrer,
    userAgent
  };
}

module.exports = { parseLine };