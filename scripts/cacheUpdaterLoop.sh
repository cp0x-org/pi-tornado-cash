#!/usr/bin/env bash
# Entry point for the cache-updater container (see docker-compose.yml).
# Runs a full cache update on start, then repeats every UPDATE_INTERVAL_SECONDS
# (default: 604800 = 7 days). Only Ethereum mainnet (netId 1) is active.
#
# The governance cache alone is refreshed much more often
# (GOVERNANCE_UPDATE_INTERVAL_SECONDS, default: 3600 = 1 hour): the UI has to
# load every block after the cache through the visitor's RPC, and public RPCs
# refuse eth_getLogs over more than a few dozen blocks, so a week-old cache
# leaves the governance page empty or stale. The refresh is incremental and cheap.
set -u

INTERVAL="${UPDATE_INTERVAL_SECONDS:-604800}"
GOV_INTERVAL="${GOVERNANCE_UPDATE_INTERVAL_SECONDS:-3600}"
NET_ID="${UPDATE_NET_ID:-1}"

echo "cache-updater started: netId=${NET_ID}, full interval=${INTERVAL}s, governance interval=${GOV_INTERVAL}s"

# bind-mount каталоги (./data/*) при первом запуске пустые — Docker не копирует
# в них содержимое образа. Засеваем их кешами из dist/ (создан на этапе сборки
# командой yarn generate и не перекрыт маунтами).
for dir in events trees governance-cache; do
  if [ -d "dist/$dir" ] && [ -z "$(ls -A "static/$dir" 2>/dev/null)" ]; then
    echo "seeding static/$dir from image copy"
    cp -a "dist/$dir/." "static/$dir/"
  fi
done

fmt_date() {
  date -u -d "@$1" '+%Y-%m-%d %H:%M:%S' 2>/dev/null || date -u -r "$1" '+%Y-%m-%d %H:%M:%S'
}

next_full=0

while true; do
  now=$(date +%s)

  if [ "$now" -ge "$next_full" ]; then
    bash ./scripts/updateCaches.sh "$NET_ID" || echo "cache update failed, will retry next cycle"
    next_full=$(($(date +%s) + INTERVAL))
    echo "next full cache update at $(fmt_date "$next_full") UTC"
  else
    echo "==> governance cache refresh ($(date -u '+%Y-%m-%d %H:%M:%S') UTC)"
    yarn -s update:governance-cache "$NET_ID" || echo "governance cache refresh failed, will retry next cycle"
  fi

  # sleep until the next governance refresh or the next full update, whichever is first
  now=$(date +%s)
  wait_for=$((next_full - now))
  if [ "$wait_for" -gt "$GOV_INTERVAL" ]; then
    wait_for="$GOV_INTERVAL"
  fi
  if [ "$wait_for" -lt 1 ]; then
    wait_for=1
  fi
  sleep "$wait_for"
done
