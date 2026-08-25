#!/usr/bin/env bash
# update.sh — rebuild + npm-pack one @tria-plc source package and re-point
# every file:...tgz reference at smartapi to the new tarball.
#
# Usage: ./update.sh <api-common|iamapi-common>
set -euo pipefail

PKG="${1:?Usage: update.sh <api-common|iamapi-common>}"
case "$PKG" in
	api-common|iamapi-common) ;;
	*) echo "Unknown package: $PKG (expected api-common or iamapi-common)" >&2; exit 1 ;;
esac

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"   # smartapi/local-packages
SMARTAPI_ROOT="$(dirname "$SCRIPT_DIR")"                      # smartapi
SOURCE_DIR="$(dirname "$SMARTAPI_ROOT")/$PKG"                 # ../$PKG (sibling of smartapi)

OLD_TGZ="$(ls "$SCRIPT_DIR"/tria-plc-"$PKG"-*.tgz 2>/dev/null | head -1 || true)"

echo "Building $PKG..."
(cd "$SOURCE_DIR" && npm run build)

echo "Packing $PKG..."
NEW_TGZ_NAME="$(cd "$SOURCE_DIR" && npm pack --pack-destination "$SCRIPT_DIR" | tail -1)"
NEW_TGZ="$SCRIPT_DIR/$NEW_TGZ_NAME"

if [[ -n "$OLD_TGZ" && "$OLD_TGZ" != "$NEW_TGZ" ]]; then
	rm -f "$OLD_TGZ"
fi

OLD_REF="local-packages/$(basename "${OLD_TGZ:-$NEW_TGZ}")"
NEW_REF="local-packages/$NEW_TGZ_NAME"

echo "Updating references: $OLD_REF -> $NEW_REF"
sed -i "s|$OLD_REF|$NEW_REF|g" "$SMARTAPI_ROOT/package.json"
sed -i "s|../../../$OLD_REF|../../../$NEW_REF|g" "$SMARTAPI_ROOT"/apps/server/*/package.json 2>/dev/null || true

echo "Done. Run 'pnpm install' at the smartapi root to refresh the lockfile."
