#!/bin/bash
# Uploads the built website (dist/) to the IONOS webspace over SFTP, changed files only.
# Same method as arbitration.org:
#   1. compares the build with the list of what the last deployment sent
#      (.moarbes-deployed.txt, kept in the site folder, refused to visitors by .htaccess),
#      and sends only the files that changed;
#   2. writes each file under a temporary name and renames it when complete,
#      so a visitor never meets half a file.
# Nothing on the server is deleted.
#
# Safety: before sending anything, it looks at the target folder. If it holds
# a Drupal or PHP site (index.php, core/, sites/, web/), it stops: the new site
# must go into its own folder, never over the current moarbes.com.
#
# Environment: SFTP_HOST, SFTP_USER, SFTP_PASSWORD, SITE_PATH (the new site's folder,
# for example /moarbes-2026); FULL=1 to send every file.
# For trials: LFTP_OPEN replaces the "open" line (for example "open file:///tmp").
set -euo pipefail

: "${SITE_PATH:?SITE_PATH is not set}"
ROOT="${SITE_PATH%/}"
LIST="$ROOT/.moarbes-deployed.txt"
BASE="set sftp:auto-confirm yes
set net:max-retries 3
set net:timeout 30
${LFTP_OPEN:-open -u \"$SFTP_USER\",\"$SFTP_PASSWORD\" sftp://$SFTP_HOST}"
WORK="$(mktemp -d)"

# 0. Safety check on the target folder.
lftp -c "$BASE
mkdir -p -f \"$ROOT\"
cls -1 \"$ROOT/\"" > "$WORK/remote.txt" 2>/dev/null || true
if grep -qE '(^|/)(index\.php|core/?|sites/?|web/?|wp-config\.php)$' "$WORK/remote.txt"; then
  echo "STOPPED: $ROOT already holds another site (Drupal/PHP files found)." >&2
  echo "Set SITE_PATH to the new, separate folder for the new website." >&2
  exit 1
fi

# 1. What the build holds.
( cd dist && find . -type f ! -name .DS_Store -print0 | sed -z 's#^\./##' | sort -z | xargs -0 sha256sum ) > "$WORK/new.txt"

# 2. What the last deployment sent.
: > "$WORK/old.txt"
if [ "${FULL:-}" != "1" ]; then
  lftp -c "$BASE
get \"$LIST\" -o \"$WORK/old.txt.got\"" >/dev/null 2>&1 && mv "$WORK/old.txt.got" "$WORK/old.txt" || echo "No list of the last deployment: every file is sent."
fi

# 3. The files that differ.
comm -13 <(sort "$WORK/old.txt") <(sort "$WORK/new.txt") | sed -E 's/^[0-9a-f]{64}  //' > "$WORK/changed.txt"
echo "$(wc -l < "$WORK/changed.txt") of $(wc -l < "$WORK/new.txt") files to send."
[ -s "$WORK/changed.txt" ] || { echo "Nothing to send."; exit 0; }
if grep -q '["$`\\]' "$WORK/changed.txt"; then echo "A file name holds a character this script does not send safely." >&2; exit 1; fi

# 4. Folders first, then the files; .htaccess last, so the rules arrive with the pages they serve.
{
  { grep / "$WORK/changed.txt" || true; } | sed -E 's#/[^/]*$##' | sort -u | while read -r dir; do echo "mkdir -p -f \"$ROOT/$dir\""; done
  { grep -v '^\.htaccess$' "$WORK/changed.txt" || true; } | while read -r file; do
    dir=""; case "$file" in */*) dir="/${file%/*}";; esac
    echo "put -O \"$ROOT$dir\" \"dist/$file\""
  done
  if grep -q '^\.htaccess$' "$WORK/changed.txt"; then echo "put -O \"$ROOT\" \"dist/.htaccess\""; fi
} > "$WORK/send.txt"

send() { lftp -c "$BASE
set cmd:fail-exit yes
$1
$(cat "$WORK/send.txt")"; }

if send "set xfer:use-temp-file yes" > "$WORK/log.txt" 2>&1; then
  echo "Sent, each file under a temporary name and then renamed."
else
  tail -5 "$WORK/log.txt" || true
  echo "The server refused that way; sending the plain way."
  send "set xfer:use-temp-file no"
  echo "Sent."
fi
sed 's/^/  /' "$WORK/changed.txt" | head -80

# 5. Remember what is there now.
lftp -c "$BASE
put \"$WORK/new.txt\" -o \"$LIST\"" >/dev/null 2>&1 && echo "List of the deployment stored." || echo "The list could not be stored; the next deployment sends every file."
