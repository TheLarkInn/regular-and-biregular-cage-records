#!/usr/bin/env bash
set -euo pipefail
echo "=== Compiling independent C++20 zero-trust biregular .g6 verifier ==="
g++ -O3 -std=c++20 verifiers/ae_verify_g6.cpp -o /tmp/ae_verify_g6
echo "=== Verifying all bundled compact biregular .g6 witnesses ==="
count=0
for f in biregular/graphs/*.g6; do
  /tmp/ae_verify_g6 "$f" >/dev/null
  count=$((count + 1))
done
echo "PASS: $count / $count bundled biregular .g6 witnesses independently verified!"
