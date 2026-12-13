#!/bin/sh
# Install dependencies through the Socket Firewall, prove nothing bypassed it, then test.
# Runs inside node:22-alpine on a Buildkite Elastic CI Stack agent in the CI VPC.
set -eu

echo "--- :socket: npm registry"
npm config get registry

echo "--- :npm: npm ci"
if ! npm ci --no-audit --no-fund --loglevel http > npm-ci.log 2>&1; then
  cat npm-ci.log
  if grep -q "E403" npm-ci.log; then
    echo "^^^ +++"
    echo ":no_entry: Socket Firewall blocked a dependency:"
    grep -E "403 Forbidden - GET|Blocked by" npm-ci.log | sed 's/^npm error //' | head -5
  fi
  exit 1
fi

via_firewall=$(grep -c "socket-firewall.ci.internal" npm-ci.log || true)
direct=$(grep -cE "https://registry\.npmjs\.org" npm-ci.log || true)
grep -E "npm http fetch GET" npm-ci.log | sed 's/^npm http fetch //' | head -20
echo "Package downloads via Socket Firewall: ${via_firewall}; direct to registry.npmjs.org: ${direct}"
if [ "$direct" -ne 0 ] || [ "$via_firewall" -eq 0 ]; then
  echo "^^^ +++"
  echo ":warning: some packages did not go through the Socket Firewall"
  exit 1
fi

echo "--- :test_tube: npm test"
npm test
