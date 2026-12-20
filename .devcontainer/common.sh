# Shared by the Codespaces scripts. Sourced, not run.
PRODUCT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../projects/sanad/product" && pwd)"
LOG="${SANAD_LOG:-/tmp/sanad-app.log}"
LOCK=/tmp/sanad-start.lock
PORT=3000

# The address the phone's browser uses: the codespace's forwarded port, or localhost elsewhere.
app_url() {
  if [ -n "${CODESPACE_NAME:-}" ] && [ -n "${GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN:-}" ]; then
    echo "https://${CODESPACE_NAME}-${PORT}.${GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN}"
  else
    echo "http://localhost:${PORT}"
  fi
}

# Writes product/.env from .env.example if missing, fills in a random BETTER_AUTH_SECRET if empty,
# and points APP_URL at this codespace's address (sign-in only accepts requests from that address).
# .env is git-ignored and never committed.
ensure_env() {
  local env="$PRODUCT/.env" url secret
  [ -f "$env" ] || cp "$PRODUCT/.env.example" "$env"
  if ! grep -qE '^BETTER_AUTH_SECRET=.{32,}' "$env"; then
    secret="$(node -e "process.stdout.write(require('crypto').randomBytes(32).toString('hex'))")"
    set_var "$env" BETTER_AUTH_SECRET "$secret"
  fi
  url="$(app_url)"
  set_var "$env" APP_URL "$url"
}

set_var() { # file, name, value
  local file="$1" name="$2" value="$3" tmp
  tmp="$(mktemp)"
  if grep -q "^$name=" "$file"; then
    awk -v n="$name" -v v="$value" 'index($0, n "=") == 1 { print n "=" v; next } { print }' "$file" > "$tmp"
  else
    cat "$file" > "$tmp"; printf '%s=%s\n' "$name" "$value" >> "$tmp"
  fi
  cat "$tmp" > "$file"; rm -f "$tmp"
}

lock_hash() { sha256sum "$PRODUCT/package-lock.json" | cut -d' ' -f1; }

# Installs the exact libraries when node_modules is missing or package-lock.json changed.
ensure_install() {
  local stamp="$PRODUCT/node_modules/.sanad-lock-hash"
  if [ ! -f "$stamp" ] || [ "$(cat "$stamp")" != "$(lock_hash)" ]; then
    echo "Installing the app's libraries..."
    (cd "$PRODUCT" && npm ci --ignore-scripts --no-audit --no-fund) || return 1
    lock_hash > "$stamp"
  fi
}
