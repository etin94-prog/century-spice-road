#!/bin/bash
cd ~/workspace/cept-sim/repo
for off in 16122601 5300000 27000001; do
  echo "=== B seed-offset=$off start $(date -Is) ==="
  start=$(date +%s)
  CEPT_SEEDS=48 CEPT_CALIBRATION_JSON=qa-results/muse-2026-12-19/calib-$off.json node qa/cept-new-calibrate.cjs --strict-curve --seed-offset=$off > qa-results/muse-2026-12-19/calib-$off.log 2>&1
  code=$?
  echo "exit=$code elapsed=$(( $(date +%s)-start ))s end $(date -Is)"
done
echo B_DONE
