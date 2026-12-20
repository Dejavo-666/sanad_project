#!/usr/bin/env bash
# Setup for the remote Gemini agent in Antigravity (.agents/environment.json runs it in each fresh cloud environment).
# Makes sure Node is the version the product needs and installs the product's libraries, so the agent can run
# bash scripts/agent-quick-check.sh. It installs no browsers: the full browser tests run on GitHub, for free.
set -uo pipefail
cd "$(dirname "$0")/.." || exit 1
product="projects/sanad/product"
want="$(tr -dc '0-9' < "$product/.nvmrc" 2>/dev/null)"; want="${want:-24}"
have="$(node -v 2>/dev/null | sed 's/^v//; s/\..*//')"
if [ "${have:-0}" -lt "$want" ]; then
  echo "Node $want is needed (found ${have:-none}). Installing it with nvm."
  export NVM_DIR="$HOME/.nvm"
  if [ ! -s "$NVM_DIR/nvm.sh" ]; then
    curl -fsSL https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh | bash || { echo "Could not install nvm."; exit 1; }
  fi
  # shellcheck disable=SC1091
  . "$NVM_DIR/nvm.sh" && nvm install "$want" && nvm alias default "$want" || { echo "Could not install Node $want."; exit 1; }
fi
echo "Node $(node -v)"
( cd "$product" && npm ci --no-audit --no-fund ) || { echo "npm ci failed in $product."; exit 1; }
git fetch -q origin main 2>/dev/null || echo "Could not fetch main; the change-log part of the quick check needs it."
echo "Ready: bash scripts/agent-quick-check.sh lessons <field> --levels <levels>   or   bash scripts/agent-quick-check.sh content"
