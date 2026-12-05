#!/usr/bin/env bash
# 把 FlClash 最新官方版本镜像到本站 R2（vpn-guide-downloads）。
# 幂等：R2 里的 flclash/latest.json 标记与 GitHub 最新版一致时直接退出；
# 不一致时下载七个官方包（Win/macOS × 双架构 + Android 三架构），逐个核对 GitHub API 给的
# sha256 摘要，全部对上才上传，最后更新标记。下载接口在镜像缺失时自动
# 回退 GitHub，所以同步失败不会影响用户下载。
set -euo pipefail
cd "$(dirname "$0")/.."

# 1) 刷新 wrangler 登录（刷新令牌自助续，流程见 MEMORY 硬规则）
python3 - <<'PY'
import re, subprocess, json, os, time
path = os.path.expanduser('~/.config/.wrangler/config/default.toml')
cfg = open(path).read()
rt = re.search(r'refresh_token\s*=\s*"([^"]+)"', cfg).group(1)
out = subprocess.run(['curl', '-s', '-X', 'POST', 'https://dash.cloudflare.com/oauth2/token',
  '-H', 'User-Agent: Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/126 Safari/537.36',
  '-H', 'Content-Type: application/x-www-form-urlencoded',
  '--data-urlencode', 'grant_type=refresh_token',
  '--data-urlencode', f'refresh_token={rt}',
  '--data-urlencode', 'client_id=54d11594-84e4-41aa-b438-e81b8fa78ee7'], capture_output=True, text=True)
d = json.loads(out.stdout)
assert 'access_token' in d, d
exp = time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime(time.time() + d.get('expires_in', 3600)))
def setf(text, key, val):
    if re.search(rf'{key}\s*=', text):
        return re.sub(rf'{key}\s*=\s*"[^"]*"', f'{key} = "{val}"', text, count=1)
    return text + f'\n{key} = "{val}"\n'
cfg = setf(cfg, 'oauth_token', d['access_token'])
cfg = setf(cfg, 'refresh_token', d.get('refresh_token', rt))
cfg = setf(cfg, 'expiration_time', exp)
open(path, 'w').write(cfg)
open('/tmp/cf-token.txt', 'w').write(d['access_token'])
PY
export CLOUDFLARE_API_TOKEN=$(cat /tmp/cf-token.txt)
WR="npx wrangler"

# 2) 取 GitHub 最新版与 R2 现有标记
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT
curl -sL -H 'Accept: application/vnd.github+json' -H 'User-Agent: vpn-install-guide-mirror' \
  https://api.github.com/repos/chen08209/FlClash/releases/latest -o "$TMP/release.json"
TAG=$(python3 -c "import json;print(json.load(open('$TMP/release.json'))['tag_name'])")
$WR r2 object get "vpn-guide-downloads/flclash/latest.json" --remote --file "$TMP/current.json" >/dev/null 2>&1 || echo '{"tag":""}' > "$TMP/current.json"
CURRENT=$(python3 -c "import json;print(json.load(open('$TMP/current.json')).get('tag',''))" 2>/dev/null || echo "")
CURRENT_NAMES=$(python3 -c "import json;print(' '.join(sorted(f['name'] for f in json.load(open('$TMP/current.json')).get('files',[]))))" 2>/dev/null || echo "")

# 3) 选七个包（Win/macOS × 双架构 + Android 三架构）、下载、验哈希
python3 - "$TMP" <<'PY'
import json, re, sys
tmp = sys.argv[1]
d = json.load(open(f'{tmp}/release.json'))
# 只取正式版（FlClash-<版本>-…），排除 FlClash-dev-<版本>-… 开发版；
# Android 同一架构有长短两种文件名，按长名优先、短名其次取。
slots = [
    [r'^FlClash-\d+\.\d+\.\d+-windows-amd64-setup\.exe$'],
    [r'^FlClash-\d+\.\d+\.\d+-windows-arm64-setup\.exe$'],
    [r'^FlClash-\d+\.\d+\.\d+-macos-arm64\.dmg$'],
    [r'^FlClash-\d+\.\d+\.\d+-macos-amd64\.dmg$'],
    [r'^FlClash-\d+\.\d+\.\d+-android-arm64-v8a\.apk$', r'^FlClash-\d+\.\d+\.\d+-android-arm64\.apk$'],
    [r'^FlClash-\d+\.\d+\.\d+-android-armeabi-v7a\.apk$', r'^FlClash-\d+\.\d+\.\d+-android-armv7\.apk$'],
    [r'^FlClash-\d+\.\d+\.\d+-android-amd64\.apk$', r'^FlClash-\d+\.\d+\.\d+-android-x86_64\.apk$'],
]
picked = []
for pats in slots:
    hit = None
    for pat in pats:
        found = [a for a in d['assets'] if re.search(pat, a['name'])]
        assert len(found) <= 1, (pat, [a['name'] for a in found])
        if found:
            hit = found[0]
            break
    assert hit, pats
    picked.append({'name': hit['name'], 'url': hit['browser_download_url'], 'size': hit['size'],
                   'sha256': (hit.get('digest') or '').removeprefix('sha256:')})
    assert picked[-1]['sha256'], hit['name']
json.dump(picked, open(f'{tmp}/picked.json', 'w'))
print('\n'.join(p['name'] for p in picked))
PY
PICKED_NAMES=$(python3 -c "import json;print(' '.join(sorted(p['name'] for p in json.load(open('$TMP/picked.json')))))")
if [ "$TAG" = "$CURRENT" ] && [ "$PICKED_NAMES" = "$CURRENT_NAMES" ]; then
  echo "flclash mirror up to date: $TAG"
  exit 0
fi
echo "mirroring FlClash $TAG (current: ${CURRENT:-none})"
python3 - "$TMP" <<'PY' > "$TMP/marker.json"
import json, sys
tmp = sys.argv[1]
tag = json.load(open(f'{tmp}/release.json'))['tag_name']
picked = json.load(open(f'{tmp}/picked.json'))
print(json.dumps({'tag': tag, 'files': [{'name': p['name'], 'size': p['size'], 'sha256': p['sha256']} for p in picked]}))
PY
while IFS= read -r name; do
  url=$(python3 -c "import json;print([p['url'] for p in json.load(open('$TMP/picked.json')) if p['name']=='$name'][0])")
  want=$(python3 -c "import json;print([p['sha256'] for p in json.load(open('$TMP/picked.json')) if p['name']=='$name'][0])")
  curl -sL --retry 3 -o "$TMP/$name" "$url"
  got=$(sha256sum "$TMP/$name" | cut -d' ' -f1)
  if [ "$got" != "$want" ]; then echo "sha256 mismatch: $name" >&2; exit 1; fi
  $WR r2 object put "vpn-guide-downloads/flclash/$TAG/$name" --file "$TMP/$name" --remote --content-type application/octet-stream >/dev/null
  echo "uploaded $name"
done < <(python3 -c "import json;[print(p['name']) for p in json.load(open('$TMP/picked.json'))]")
$WR r2 object put "vpn-guide-downloads/flclash/latest.json" --file "$TMP/marker.json" --remote --content-type application/json >/dev/null
echo "flclash mirror updated: $TAG"
