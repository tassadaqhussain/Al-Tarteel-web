#!/usr/bin/env bash
# Pin hybrid post-quantum TLS in nginx. Never leaves nginx with a config it rejects,
# and never fails a deploy.
set -uo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SOURCE="${REPO_ROOT}/deploy/nginx/pqc-tls.conf"
TARGET="${NGINX_CONF_DIR:-/etc/nginx/conf.d}/00-pqc-tls.conf"

command -v nginx >/dev/null 2>&1 || exit 0

version="$(nginx -V 2>&1 | grep -oE '(built|running) with OpenSSL [0-9]+\.[0-9]+' | tail -1 | awk '{print $NF}')"
major="${version%%.*}"
minor="${version##*.}"
if [[ -z "${version}" ]] || (( major < 3 || (major == 3 && minor < 5) )); then
  echo "WARNING: nginx uses OpenSSL ${version:-unknown}; hybrid TLS needs 3.5+. Not pinned."
  exit 0
fi

backup=""
[[ -f "${TARGET}" ]] && backup="$(cat "${TARGET}")"
cp "${SOURCE}" "${TARGET}" || { echo "WARNING: could not write ${TARGET}"; exit 0; }

if nginx -t >/dev/null 2>&1; then
  systemctl reload nginx >/dev/null 2>&1 || true
  echo "Hybrid TLS groups pinned in ${TARGET}"
else
  if [[ -n "${backup}" ]]; then printf '%s\n' "${backup}" > "${TARGET}"; else rm -f "${TARGET}"; fi
  echo "WARNING: nginx rejected the hybrid TLS snippet; change reverted."
fi
exit 0
