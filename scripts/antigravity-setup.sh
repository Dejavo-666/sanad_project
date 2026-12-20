#!/usr/bin/env bash
# Setup for the remote Gemini agent in Antigravity (.agents/environment.json runs it in each fresh cloud environment).
# Makes sure Node is the version the product needs, installs the product's libraries, and adds the Sanad repository
# as "upstream" when this copy is the agent's fork, so the agent can run bash scripts/agent-quick-check.sh.
# It installs no browsers: the full browser tests run on GitHub, for free. On any other computer it does nothing
# unless run with --force, so a local Gemini worker that reads .agents/ never installs anything by itself.
set -uo pipefail
cd "$(dirname "$0")/.." || exit 1
UPSTREAM="https://github.com/Dejavo-666/sanad_project.git"
if [ "${1:-}" != --force ] && [ ! -d /home/antigravity ] && [ -z "${ANTIGRAVITY_REMOTE:-}" ]; then
  echo "Not in Antigravity's cloud environment, so nothing was installed. Run with --force to install anyway."
  exit 0
fi
product="projects/sanad/product"
want="$(sed -E 's/^v?([0-9]+).*/\1/' "$product/.nvmrc" 2>/dev/null | head -n 1)"; want="${want:-24}"
have="$(node -v 2>/dev/null | sed -E 's/^v?([0-9]+).*/\1/')"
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
# The agent works in its own fork: main comes from the Sanad repository itself (public, no sign-in needed).
if ! git remote get-url origin 2>/dev/null | grep -qi 'Dejavo-666/sanad_project'; then
  git remote get-url upstream >/dev/null 2>&1 || git remote add upstream "$UPSTREAM"
  git fetch -q upstream main || echo "Could not fetch the Sanad repository's main."
else
  git fetch -q origin main || echo "Could not fetch main."
fi
echo "Ready: bash scripts/agent-quick-check.sh lessons <field> --levels <levels>   or   bash scripts/agent-quick-check.sh content"
