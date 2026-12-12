#!/bin/sh
# Playwright images from 1.66.0 install Node from nodejs.org, so python3 (once
# pulled in by the NodeSource package) is gone. Install the Noble release
# packages directly, checksum-pinned, without refreshing the apt indexes.
# Only the packages the 1.66.0 image lacks are listed; release-pocket files stay
# in the pool, unlike superseded -updates versions.
set -eu
dir="$RUNNER_TEMP/image-python"
mkdir -p "$dir"
cd "$dir"
while read -r path sum; do
  file=${path##*/}
  curl -fsSL --retry 3 "https://archive.ubuntu.com/ubuntu/pool/main/$path" -o "$file"
  echo "$sum  $file" | sha256sum -c -
done <<'EOF'
p/python3.12/libpython3.12-minimal_3.12.3-1_amd64.deb 28ddd9458eee6592895865de205ee8bd173fc4107e3efd9be214ecb4dbb2b151
p/python3.12/python3.12-minimal_3.12.3-1_amd64.deb af9ce0b1da62af10ae8984d27638a7f6901cb20a2893fbedb72dc52fa53c87bc
p/python3.12/libpython3.12-stdlib_3.12.3-1_amd64.deb d5428fb7fc16f2b930d6df489bdb69a94f72adb7ed21541c9e76f2d5c2a444e1
m/media-types/media-types_10.1.0_all.deb 31bfb7eec55ab6d34a50ba995150e1498d4cb897714085d8025e330d3b529747
n/netbase/netbase_6.4_all.deb 8cdbc9c3dca01e660759bf9d840f72e45ac72faf5d19ca1faecacaf6a60c1a87
t/tzdata/tzdata_2024a-2ubuntu1_all.deb f5bca0c788a4fc465c435f7e8a54b2594e9cbf1a22abb263a59e393f1cb666e1
libn/libnsl/libnsl2_1.3.0-3build3_amd64.deb 2afd06f01eeb650262ca66b08842cc555be49d9f7586ad662531ead0f614eaca
libt/libtirpc/libtirpc3t64_1.3.4+ds-1.1build1_amd64.deb 3a3cd37160399ab235fdf2f13159fd288940abb9660e0ed1afb418b44c73d43a
libt/libtirpc/libtirpc-common_1.3.4+ds-1.1build1_all.deb 212d8873ac952bc68f4cf56d7eaf17566f86f5c7cc4b971899a0c56e174699cc
p/python3-defaults/python3-minimal_3.12.3-0ubuntu1_amd64.deb 3eff923ca78fc71fd332f9e0c1e8e46eac4ee6cb8e4cc9d8c34e33271aed3871
EOF
export DEBIAN_FRONTEND=noninteractive
# python3-minimal pre-depends on a configured python3.12-minimal: install it last.
dpkg --install $(ls ./*.deb | grep -v '/python3-minimal_')
dpkg --install ./python3-minimal_*.deb
python3 -c 'import unittest, json'
