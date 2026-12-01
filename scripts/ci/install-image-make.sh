#!/bin/sh
# The pinned Noble Playwright image omits make. Install its matching Ubuntu
# package directly so browser jobs do not need to refresh the apt indexes.
set -eu
file=make_4.3-4.1build2_amd64.deb
cd "$RUNNER_TEMP"
curl -fsSL --retry 3 "https://archive.ubuntu.com/ubuntu/pool/main/m/make-dfsg/$file" -o "$file"
echo "1fe6a815b56c7b6e9ce4086a363f09444bbd0a0d30e230c453d0b78e44b57a99  $file" | sha256sum -c -
dpkg --install "$file"
