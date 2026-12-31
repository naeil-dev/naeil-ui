#!/bin/bash
# Two loops side by side: both exactly as now. Never stops on a failure before the record is saved.
set +e
out=$PWD/test-results/hang; mkdir -p "$out"; end=$(($(date +%s) + ${LOOP_SECONDS:-600}))
work() {
  n=0
  while [ "$(date +%s)" -lt "$end" ]; do
    n=$((n + 1)); r=$out/$1-$n; log=/tmp/pw-$1.log; rm -f "$log"
    if [ $1 = b ]; then export DEBUG=pw:protocol DEBUG_FILE=$log; fi
    RECORD=$r SHOWCASE_PORT=$(($2 + n * 2)) FRESH=$3 SHOWCASE_BROWSERS=chromium SHOWCASE_EVIDENCE=/tmp/ev-$1 \
      node scripts/showcase-acceptance.mjs > "$r.txt" 2>&1
    c=$?; echo "$1 $n exit $c load $(cut -d' ' -f1-2 /proc/loadavg)" | tee -a "$out/result.txt"
    if [ $c != 0 ] && [ -f "$log" ]; then tail -c 12000000 "$log" | cut -c1-3000 | gzip > "$r-protocol.gz"; fi
  done
}
work a 4300 "" & work b 4400 "" & wait
exit 0
