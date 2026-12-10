#!/usr/bin/env bash
# push.sh – ulozi vsechny zmeny a pushne je na GitHub (davidjamnicky-dev/projekt)
# Pouziti: ./push.sh ["zprava commitu"]
# Token se hleda v $GITHUB_PERSONAL_ACCESS_TOKEN, jinak v lokalnim opencode.json (ten je gitignorenuty).
set -euo pipefail
cd "$(dirname "$(readlink -f "$0")")"

REPO_URL="github.com/davidjamnicky-dev/projekt.git"

# 1) Získej token z prostředí, jinak z opencode.json
TOKEN="${GITHUB_PERSONAL_ACCESS_TOKEN:-}"
if [[ -z "$TOKEN" && -f opencode.json ]]; then
  TOKEN=$(grep -oE 'Bearer [A-Za-z0-9_]+[A-Za-z0-9]*' opencode.json | head -1 | cut -d' ' -f2)
fi
if [[ -z "$TOKEN" ]]; then
  echo "CHYBA: token nenalezen (nastav GITHUB_PERSONAL_ACCESS_TOKEN nebo mel opencode.json s MCP github)." >&2
  exit 1
fi

# 2) Commit
MSG="${1:-snapshot: $(date '+%Y-%m-%d %H:%M:%S')}"
git add -A
if git diff --cached --quiet; then
  echo "Zadne zmeny ke commitu, pouzivam prazdny push pro sync."
else
  git commit -m "$MSG"
fi

# 3) Push (token jen v jednorazove URL, ne ve configu)
PUSH_URL="https://x-access-token:${TOKEN}@${REPO_URL}"
git fetch -q "$PUSH_URL" main
git push "$PUSH_URL" HEAD:main
echo "PUSH OK -> https://github.com/davidjamnicky-dev/projekt"
