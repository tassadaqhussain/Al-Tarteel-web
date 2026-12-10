#!/usr/bin/env bash
# Give the server a random JWT_SECRET the first time it needs one.
#
# Does nothing when deploy/production.env already holds a real value, so the
# secret is generated once and kept across deploys. When it is missing or a
# published placeholder, the old effective value is first saved to backend/.env
# as LEGACY_PASSWORD_PEPPER so older password hashes can still be checked.
# The secret is never printed.
#
# Usage: bash scripts/ensure-jwt-secret.sh <deploy env file> <backend env file>
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck source=load-env-file.sh
source "${SCRIPT_DIR}/load-env-file.sh"

env_file="${1:?deploy env file required}"
backend_env="${2:?backend env file required}"
[[ -f "${env_file}" && -f "${backend_env}" ]] || { echo "Missing ${env_file} or ${backend_env}" >&2; exit 1; }

read_value() { # file key
  (unset "$2"; load_env_file "$1"; printf '%s' "${!2:-}")
}

set_value() { # file key value — replaces the key, keeps the file's owner and mode
  local rest
  rest="$(grep -vE "^[[:space:]]*(export[[:space:]]+)?$2[[:space:]]*=" "$1" || true)"
  printf '%s\n%s=%s\n' "${rest}" "$2" "$3" > "$1"
}

current="$(read_value "${env_file}" JWT_SECRET)"
# Same placeholders the API refuses (backend/src/crypto/key-manager.ts).
placeholder='change[-_]?me|change-in-production|your-super-secret|default-secret'
if [[ -n "${current}" ]] && ! printf '%s' "${current}" | grep -qiE "${placeholder}"; then
  exit 0
fi

if [[ -z "$(read_value "${backend_env}" LEGACY_PASSWORD_PEPPER)" ]]; then
  # With nothing set, docker-compose.prod.yml passed this default to the API.
  set_value "${backend_env}" LEGACY_PASSWORD_PEPPER "${current:-change-me-in-production}"
fi

secret="$(od -An -N32 -tx1 /dev/urandom | tr -d ' \n')"
[[ ${#secret} -eq 64 ]] || { echo "Could not generate a random secret" >&2; exit 1; }
set_value "${env_file}" JWT_SECRET "${secret}"
echo "Generated a new JWT_SECRET in ${env_file} (one time). Everyone must sign in again."
